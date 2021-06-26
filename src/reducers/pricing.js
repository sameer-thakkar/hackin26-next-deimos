import { fromJS, List, Map } from 'immutable';
import { pricingActions } from 'Actions/pricing';
import Pricing from 'Models/pricing';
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
const createInventoryMapByDateTour = inventoryMapByDate =>
	inventoryMapByDate.map(y =>
		y
			.groupBy(z => String(z.get('tourId')))
			.map(t =>
				t.sort(
					(a, b) =>
						parseFloat(
							String(a.get('startTime')).replace(':', ''),
						) -
						parseFloat(String(b.get('startTime')).replace(':', '')),
				),
			),
	);

const createInventoryMapByDateTime = inventoryMapByDate =>
	inventoryMapByDate.map(y => y.groupBy(z => String(z.get('startTime'))));

const createInventoryMapByTourDate = inventoryMapByTour =>
	inventoryMapByTour
		.map(y => y.groupBy(z => String(z.get('startDate'))))
		.map(d =>
			d.sort(
				(a, b) =>
					parseFloat(String(a.get('startTime')).replace(':', '')) -
					parseFloat(String(b.get('startTime')).replace(':', '')),
			),
		);

const formatTourData = tours => fromJS(tours).groupBy(x => String(x.get('id')));

const computeInventoryStructure = ({
	inventoryMap,
	sortedInventoryDates,
	tourMap,
}) => {
	const dateMultiplicity = sortedInventoryDates.size > 1 ? 'MD' : 'SD';
	const tourMultiplicity = tourMap.keySeq().size > 1 ? 'Mt' : 'St';
	const maxUniqueTimeSlots = inventoryMap
		.valueSeq()
		.reduce((maxUniqueTimes, tourInvListMap) => {
			const maxUniqueTimesForDate = tourInvListMap
				.valueSeq()
				.reduce((max, invList) => Math.max(max, invList.size), 0);
			return Math.max(maxUniqueTimes, maxUniqueTimesForDate);
		}, 0);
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
		tours = variants.map(({ id, tours }) => ({
			variantId: id,
			...tours[0],
		}));
	}
	tours = tours.map(tour => {
		const { userFields: unformattedUserFields, ...otherTourProps } = tour;
		return {
			userFields: formatUserFields(unformattedUserFields),
			...otherTourProps,
		};
	});
	const tourIds = tours.map(({ id }) => id);
	let inventoryMapFromList = fromJS(pricingJson.inventoryList);
	if (hasComboVariants) {
		inventoryMapFromList = inventoryMapFromList.filter(inv =>
			tourIds.includes(inv.get('tourId')),
		);
	}
	const inventoryMapByDate = inventoryMapFromList.groupBy(x =>
		x.get('startDate'),
	);
	const inventoryMapByTour = inventoryMapFromList.groupBy(x =>
		x.get('tourId'),
	);
	const inventoryMap = createInventoryMapByDateTour(inventoryMapByDate);
	const inventoryMapByDateTime = createInventoryMapByDateTime(
		inventoryMapByDate,
	);
	const inventoryMapByTourDate = createInventoryMapByTourDate(
		inventoryMapByTour,
	);
	const sortedInventoryDates = new List(
		inventoryMap.keySeq().toArray().sort(),
	);
	const sortedInventoryDatesByTour = inventoryMapByTourDate.map(tourDateMap =>
		tourDateMap.keySeq().toArray().sort(),
	);
	const tourMap = formatTourData(tours);
	const inventoryStructure = computeInventoryStructure({
		inventoryMap,
		sortedInventoryDates,
		tourMap,
	});
	return fromJS({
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
		...otherPricingProps,
	});
};

export const pricingStore = (state = new Map({}), action) => {
	switch (action.type) {
		case pricingActions.REQUEST_PRICING: {
			const { productId } = action;
			return state.setIn(
				['status', 'isFetching', String(productId)],
				true,
			);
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
			return state
				.setIn(['byProductId', String(productId)], pricing)
				.setIn(['byProductIdCopy', String(productId)], pricing)
				.setIn(['status', 'isFetching', String(productId)], false);
		}
		case ActionTypes.RESET_PRICING: {
			const {
				payload: { productId },
			} = action;
			const pricing = new Pricing();
			return state.setIn(['byProductId', String(productId)], pricing);
		}
		default:
			return state;
	}
};
