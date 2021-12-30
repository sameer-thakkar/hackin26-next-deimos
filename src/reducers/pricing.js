import groupBy from 'lodash.groupby';
import { pricingActions } from 'Actions/pricing';
import { ActionTypes } from 'Actions/actions';
import { toLocalDateTime } from 'Utils/dateUtils';
import { FIELD_NAME } from 'Constants/constants';

/**
 *  Takes in userFields array and returns new userFields after
 *	formatting each field object present in the userFields.
 *  @param userFields
 *  @returns userFields
 */
const formatUserFields = userFields =>
	userFields.map(field => {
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
			fieldStruct.displayName = field.tourUserCustomField.name;
			fieldStruct.dataType = field.tourUserCustomField.type;
			fieldStruct.customFieldType = fieldStruct.dataType;
		} else {
			fieldStruct.displayName = field.type.displayName;
			fieldStruct.dataType = field.type.dataType;
		}
		return fieldStruct;
	});

// Sorting the timeslots by time, assuming that the startTime values are all in a standard 'HH:MM:SS' format
const createInventoryMapByDateTour = inventoryMapByDate => {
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
				(a, b) =>
					parseFloat(String(a?.startTime).replace(':', '')) -
					parseFloat(String(b?.startTime).replace(':', '')),
			);
		}
		newInventoryMapByDate[item] = unSortedInventoryByTourDate;
	}
	return newInventoryMapByDate;
};

const createInventoryMapByDateTime = inventoryMapByDate => {
	const newInventoryMapByDateTime = { ...inventoryMapByDate };
	for (const item in newInventoryMapByDateTime) {
		newInventoryMapByDateTime[item] = groupBy(
			newInventoryMapByDateTime[item],
			'startTime',
		);
	}
	return newInventoryMapByDateTime;
};

const createInventoryMapByTourDate = inventoryMapByTour => {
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
				(a, b) =>
					parseFloat(String(a?.startTime).replace(':', '')) -
					parseFloat(String(b?.startTime).replace(':', '')),
			);
		}
		newInventoryMapByTour[item] = unSortedInventoryByTourDate;
	}
	return newInventoryMapByTour;
};

const createSortedInventoryDatesByTour = inventoryMapByTourDate => {
	const newSortedInventoryMapByTourDate = { ...inventoryMapByTourDate };
	for (const item in newSortedInventoryMapByTourDate) {
		newSortedInventoryMapByTourDate[item] = Object.keys(
			newSortedInventoryMapByTourDate[item],
		).sort();
	}
	return newSortedInventoryMapByTourDate;
};

const formatTourData = tours => groupBy(tours, 'id');

const computeInventoryStructure = ({
	inventoryMap,
	sortedInventoryDates,
	tourMap,
}) => {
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

const convertInventoryToLocalTime = (apiJSON, inventoryTimeZone) => {
	const localDateInventoryList = apiJSON.inventoryList.map(
		({
			startDate,
			startTime,
			endTime,
			originalStartTime,
			...inventory
		}) => {
			const {
				date: localStartDate,
				time: localStartTime,
			} = toLocalDateTime(startDate, startTime, inventoryTimeZone);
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
		inventoryList: localDateInventoryList,
	};
};

const createPricingFromJson = (pricingJson, variantId) => {
	const { variants, ...otherPricingProps } = pricingJson;
	if (!variants?.length) {
		return null;
	}
	const variantIds = variants.map(({ id }) => id);
	const hasComboVariants = variants.some(({ tours }) => tours.length > 1);
	let { tours } = variants.find(({ id }) => id === variantId) || variants[0];
	if (!hasComboVariants) {
		tours = variants.map(({ tours }) => tours[0]);
	}
	tours = tours.map(tour => {
		const { userFields: unformattedUserFields, ...otherTourProps } = tour;
		return {
			userFields: formatUserFields(unformattedUserFields),
			...otherTourProps,
		};
	});
	const tourIds = tours.map(({ id }) => id);
	let inventoryMapFromList = pricingJson.inventoryList;
	if (hasComboVariants) {
		inventoryMapFromList = inventoryMapFromList.filter(inv =>
			tourIds.includes(inv?.tourId),
		);
	}
	const inventoryMapByDate = groupBy(inventoryMapFromList, 'startDate');
	const inventoryMapByTour = groupBy(inventoryMapFromList, 'tourId');
	const inventoryMap = createInventoryMapByDateTour(inventoryMapByDate);
	const inventoryMapByDateTime = createInventoryMapByDateTime(
		inventoryMapByDate,
	);
	const inventoryMapByTourDate = createInventoryMapByTourDate(
		inventoryMapByTour,
	);
	const sortedInventoryDates = Object.keys(inventoryMap).sort();
	const sortedInventoryDatesByTour = createSortedInventoryDatesByTour(
		inventoryMapByTourDate,
	);
	const tourMap = formatTourData(tours);

	const inventoryStructure = computeInventoryStructure({
		inventoryMap,
		sortedInventoryDates,
		tourMap,
	});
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
		...otherPricingProps,
	};
};

export const pricingStore = (state = {}, action) => {
	switch (action.type) {
		case pricingActions.REQUEST_PRICING: {
			const { productId } = action;
			return {
				...state,
				status: {
					...state?.['status'],
					isFetching: {
						...state?.['status']?.['isFetching'],
						[String(productId)]: true,
					},
				},
			};
		}
		case pricingActions.RECEIVE_PRICING: {
			const {
				payload: {
					productId,
					variantId,
					pricingJSON,
					isDigitalExperience,
					inventoryTimeZone,
				},
			} = action;
			const finalPricingJson = isDigitalExperience
				? convertInventoryToLocalTime(pricingJSON, inventoryTimeZone)
				: pricingJSON;
			const pricing = createPricingFromJson(finalPricingJson, variantId);
			return {
				...state,
				byProductId: {
					...state['byProductId'],
					[String(productId)]: pricing,
				},
				byProductIdCopy: {
					...state.byProductIdCopy,
					[String(productId)]: pricing,
				},
				status: {
					...state.status,
					isFetching: {
						...state?.status?.isFetching,
						[String(productId)]: false,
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
					...state['byProductId'],
					[String(productId)]: pricing,
				},
			};
		}
		default:
			return state;
	}
};
