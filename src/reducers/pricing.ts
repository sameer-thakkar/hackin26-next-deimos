// @ts-expect-error TS(7016): Could not find a declaration file for module 'loda... Remove this comment to see the full error message
import groupBy from 'lodash.groupby';

import { toLocalDateTime } from 'Utils/dateUtils';

import { ActionTypes } from 'Actions/actions';
import { pricingActions } from 'Actions/pricing';

import { FIELD_NAME, PRICE_RANGE_DELIMETER } from 'Constants/constants';

/**
 *  Takes in userFields array and returns new userFields after
 *	formatting each field object present in the userFields.
 *  @param userFields
 *  @returns userFields
 */

const formatUserFields = (userFields: any) =>
	userFields.map((field: any) => {
		const fieldStruct = {
			id: field.id,
			// regex, errorMessage
			errorMessage: field.type.errorMessage,
			// required, tourId
			required: field.required,
			tourId: field.tourId,
			// Other
			maxLength: field.type.maxLength,
			maxValue: field.type.maxValue,
			minLength: field.type.minLength,
			minValue: field.type.minValue,
			// Default Value
			value: '',
			// level: ALL_CUSTOMER, PRIMARY_CUSTOMER
			level: field.level,
			name: field.type.name,
			// ENUM values
			tourUserCustomFieldEnumValues:
				field.tourUserCustomField.tourUserCustomFieldEnumValues,
		};

		// displayName, dataType
		if (field.type.name === FIELD_NAME.CUSTOM) {
			(fieldStruct as any).displayName = field.tourUserCustomField.name;
			(fieldStruct as any).dataType = field.tourUserCustomField.type;
			(fieldStruct as any).customFieldType = (
				fieldStruct as any
			).dataType;
		} else {
			(fieldStruct as any).displayName = field.type.displayName;
			(fieldStruct as any).dataType = field.type.dataType;
		}
		return fieldStruct;
	});

// Sorting the timeslots by time, assuming that the startTime values are all in a standard 'HH:MM:SS' format
const createInventoryMapByDateTour = (inventoryMapByDate: any) => {
	const newInventoryMapByDate = { ...inventoryMapByDate };
	for (const item in newInventoryMapByDate) {
		const unSortedInventoryByTourDate = groupBy(
			newInventoryMapByDate[item],
			'tourId',
		);
		for (const item in unSortedInventoryByTourDate) {
			unSortedInventoryByTourDate[item] = unSortedInventoryByTourDate[
				item
			].sort(
				(a: any, b: any) =>
					parseFloat(String(a?.startTime).replace(':', '')) -
					parseFloat(String(b?.startTime).replace(':', '')),
			);
		}
		newInventoryMapByDate[item] = unSortedInventoryByTourDate;
	}
	return newInventoryMapByDate;
};

const createInventoryMapByDateTime = (inventoryMapByDate: any) => {
	const newInventoryMapByDateTime = { ...inventoryMapByDate };
	for (const item in newInventoryMapByDateTime) {
		newInventoryMapByDateTime[item] = groupBy(
			newInventoryMapByDateTime[item],
			'startTime',
		);
	}
	return newInventoryMapByDateTime;
};

const createInventoryMapByTourDate = (inventoryMapByTour: any) => {
	const newInventoryMapByTour = { ...inventoryMapByTour };
	for (const item in newInventoryMapByTour) {
		const unSortedInventoryByTourDate = groupBy(
			newInventoryMapByTour[item],
			'startDate',
		);
		for (const item in unSortedInventoryByTourDate) {
			unSortedInventoryByTourDate[item] = unSortedInventoryByTourDate[
				item
			].sort(
				(a: any, b: any) =>
					parseFloat(String(a?.startTime).replace(':', '')) -
					parseFloat(String(b?.startTime).replace(':', '')),
			);
		}
		newInventoryMapByTour[item] = unSortedInventoryByTourDate;
	}
	return newInventoryMapByTour;
};

const createSortedInventoryDatesByTour = (inventoryMapByTourDate: any) => {
	const newSortedInventoryMapByTourDate = { ...inventoryMapByTourDate };
	for (const item in newSortedInventoryMapByTourDate) {
		newSortedInventoryMapByTourDate[item] = Object.keys(
			newSortedInventoryMapByTourDate[item],
		).sort();
	}
	return newSortedInventoryMapByTourDate;
};

const formatTourData = (tours: any) => groupBy(tours, 'id');

const computeInventoryStructure = ({
	inventoryMap,
	sortedInventoryDates,
	tourMap,
}: any) => {
	const dateMultiplicity = sortedInventoryDates.length > 1 ? 'MD' : 'SD';
	const tourMultiplicity = Object.keys(tourMap).length > 1 ? 'Mt' : 'St';
	let maxUniqueTimeSlots = 0;
	for (const tourListMap in inventoryMap) {
		let maxLengthForTour = 0;
		for (const item in inventoryMap[tourListMap]) {
			maxLengthForTour = Math.max(
				inventoryMap[tourListMap][item].length,
				maxLengthForTour,
			);
		}
		maxUniqueTimeSlots = Math.max(maxLengthForTour, maxUniqueTimeSlots);
	}
	const timeMultiplicity = maxUniqueTimeSlots > 1 ? 'MT' : 'ST';
	const isDisabledProduct = sortedInventoryDates.length === 0;
	return isDisabledProduct
		? 'Unavailable'
		: `${dateMultiplicity}_${tourMultiplicity}_${timeMultiplicity}`;
};

const convertInventoryToLocalTime = (apiJSON: any, inventoryTimeZone: any) => {
	const localDateAvailabilities = apiJSON.availabilities.map(
		({
			// @ts-expect-error TS(7031): Binding element 'startDate' implicitly has an 'any... Remove this comment to see the full error message
			startDate,
			// @ts-expect-error TS(7031): Binding element 'startTime' implicitly has an 'any... Remove this comment to see the full error message
			startTime,
			// @ts-expect-error TS(7031): Binding element 'endTime' implicitly has an 'any' ... Remove this comment to see the full error message
			endTime,
			// @ts-expect-error TS(7031): Binding element 'originalStartTime' implicitly has... Remove this comment to see the full error message
			originalStartTime,
			...inventory
		}) => {
			const { date: localStartDate, time: localStartTime } =
				toLocalDateTime(startDate, startTime, inventoryTimeZone);
			const { time: localOriginalStartTime } = toLocalDateTime(
				startDate,
				originalStartTime,
				inventoryTimeZone,
			);
			const { time: localEndTime } = toLocalDateTime(
				startDate,
				endTime,
				inventoryTimeZone,
			);
			return {
				startDate: localStartDate,
				startTime: localStartTime,
				endTime: localEndTime,
				originalStartTime: localOriginalStartTime,
				...inventory,
			};
		},
	);

	return {
		...apiJSON,
		availabilities: localDateAvailabilities,
	};
};

const createPricingFromJson = (
	pricingJson: any,
	variantId: any,
	variants: any,
	currency: any,
	currentAvailabilities = [],
	inventoryStructure: any,
) => {
	if (!variants?.length) {
		return null;
	}
	const accumulatedAvailabilities = currentAvailabilities.concat(
		pricingJson.availabilities,
	);
	// @ts-expect-error TS(7031): Binding element 'id' implicitly has an 'any' type.
	const variantIds = variants.map(({ id }) => id);
	// @ts-expect-error TS(7031): Binding element 'tours' implicitly has an 'any' ty... Remove this comment to see the full error message
	const hasComboVariants = variants.some(({ tours }) => tours.length > 1);
	let { tours } =
		// @ts-expect-error TS(7031): Binding element 'id' implicitly has an 'any' type.
		variants.find(({ id }) => Number(id) === Number(variantId)) ||
		variants[0];
	if (!hasComboVariants) {
		// @ts-expect-error TS(7031): Binding element 'tours' implicitly has an 'any' ty... Remove this comment to see the full error message
		tours = variants.map(({ tours }) => tours[0]);
	}
	tours = tours.map((tour: any) => {
		const { userFields: unformattedUserFields, ...otherTourProps } = tour;
		return {
			userFields: formatUserFields(unformattedUserFields),
			...otherTourProps,
		};
	});
	// @ts-expect-error TS(7031): Binding element 'id' implicitly has an 'any' type.
	const tourIds = tours.map(({ id }) => id);
	let inventoryMapList = accumulatedAvailabilities;
	if (hasComboVariants) {
		inventoryMapList = accumulatedAvailabilities.filter(inv =>
			tourIds.includes((inv as any)?.tourId),
		);
	}
	const inventoryMapByDate = groupBy(inventoryMapList, 'startDate');
	const inventoryMapByTour = groupBy(inventoryMapList, 'tourId');
	const inventoryMap = createInventoryMapByDateTour(inventoryMapByDate);
	const inventoryMapByDateTime =
		createInventoryMapByDateTime(inventoryMapByDate);
	const inventoryMapByTourDate =
		createInventoryMapByTourDate(inventoryMapByTour);
	const sortedInventoryDates = Object.keys(inventoryMap).sort();
	const sortedInventoryDatesByTour = createSortedInventoryDatesByTour(
		inventoryMapByTourDate,
	);
	const tourMap = formatTourData(tours);

	return {
		variants,
		variantIds,
		tours,
		tourMap,
		tourIds,
		inventoryMap,
		inventoryMapByDateTime,
		inventoryMapByTourDate,
		sortedInventoryDates,
		sortedInventoryDatesByTour,
		inventoryStructure,
		inventoryMapByDate,
		...pricingJson,
		currency,
		availabilities: accumulatedAvailabilities,
	};
};

// @ts-expect-error TS(7006): Parameter 'action' implicitly has an 'any' type.
export const pricingStore = (state = {}, action) => {
	switch (action.type) {
		case pricingActions.REQUEST_PRICING_FOR_RANGE: {
			const {
				payload: { productId, fromDate, toDate },
			} = action;
			return {
				...state,
				status: {
					// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
					...state?.['status'],
					isFetching: {
						// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
						...state?.['status']?.['isFetching'],
						[String(productId)]: true,
						[`${String(productId)}${PRICE_RANGE_DELIMETER}${
							fromDate ?? ''
						}${PRICE_RANGE_DELIMETER}${toDate ?? ''}`]: true,
					},
				},
			};
		}
		case pricingActions.RECEIVE_PRICING_FOR_RANGE: {
			const {
				payload: {
					productId,
					variantId,
					pricingJSON,
					isDigitalExperience,
					inventoryTimeZone,
					variants,
					currenciesMap,
					flushExistingInventories = false,
					inventoryStructure,
				},
			} = action;
			const { fromDate, toDate } = pricingJSON;
			const finalPricingJson = isDigitalExperience
				? convertInventoryToLocalTime(pricingJSON, inventoryTimeZone)
				: pricingJSON;
			const currentAvailabilities = !flushExistingInventories
				? (state as any)?.byProductId?.[String(productId)]
						?.availabilities ?? []
				: [];

			const pricing = createPricingFromJson(
				finalPricingJson,
				variantId,
				variants,
				currenciesMap[finalPricingJson?.currencyCode],
				currentAvailabilities,
				inventoryStructure,
			);
			return {
				...state,
				byProductId: {
					// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
					...state['byProductId'],
					[String(productId)]: pricing,
				},
				byProductIdCopy: {
					...(state as any).byProductIdCopy,
					[String(productId)]: pricing,
				},
				status: {
					...(state as any).status,
					isFetching: {
						...(!flushExistingInventories
							? (state as any)?.status?.isFetching
							: null),
						[String(productId)]: false,
						[`${String(productId)}${PRICE_RANGE_DELIMETER}${
							fromDate ?? ''
						}${PRICE_RANGE_DELIMETER}${toDate ?? ''}`]: false,
					},
				},
			};
		}
		case ActionTypes.RESET_PRICING: {
			const {
				payload: { productId },
			} = action;
			const pricing = {};
			return {
				...state,

				byProductId: {
					// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
					...state['byProductId'],
					[String(productId)]: pricing,
				},
			};
		}
		default:
			return state;
	}
};
