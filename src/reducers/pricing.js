import { fromJS, List } from 'immutable';
import { pricingActions } from 'Actions/pricing';
import Pricing from 'Models/pricing';
import { PricingStore } from 'Models/store/pricing';
import { ActionTypes } from 'Actions/actions';
import DateUtils from 'Utils/dateUtils';

const initialState = new PricingStore({
	byProductId: fromJS({}),
	status: fromJS({ isFetching: {} }),
});

/**
 *  Takes in userFields array and returns new userFields after
 *	formatting each field object present in the userFields.
 *  @param userFields
 *  @returns userFields
 */
const formatUserFields = (userFields) =>
	userFields.map((field) => {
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
		if (field.type.name === 'CUSTOM') {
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
const createInventoryMapByDateVariant = (inventoryMapByDate) =>
	inventoryMapByDate.map((y) =>
		y
			.groupBy((z) => String(z.get('tourId')))
			.map((v) =>
				v.sort(
					(a, b) =>
						parseFloat(
							String(a.get('startTime')).replace(':', ''),
						) -
						parseFloat(String(b.get('startTime')).replace(':', '')),
				),
			),
	);

const createInventoryMapByDateTime = (inventoryMapByDate) =>
	inventoryMapByDate.map((y) => y.groupBy((z) => String(z.get('startTime'))));

const formatTourData = (tours) =>
	fromJS(tours).groupBy((x) => String(x.get('id')));

const computeInventoryStructure = ({
	inventoryMap,
	sortedInventoryDates,
	tourMap,
}) => {
	const dateMultiplicity = sortedInventoryDates.size > 1 ? 'MD' : 'SD';
	const tourMultiplicity = tourMap.keySeq().size > 1 ? 'MV' : 'SV';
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

const createPricingFromJson = (pricingJSON) => {
	const { tours: dirtyTours, ...otherPricingProps } = pricingJSON;
	const tours = dirtyTours.map((dirtyTour) => {
		const { userFields: dirtyUserFields, ...otherTourProps } = dirtyTour;
		return {
			userFields: formatUserFields(dirtyUserFields),
			...otherTourProps,
		};
	});
	const inventoryMapByDate = fromJS(pricingJSON.inventoryList).groupBy((x) =>
		x.get('startDate'),
	);
	const inventoryMap = createInventoryMapByDateVariant(inventoryMapByDate);
	const inventoryMapByDateTime = createInventoryMapByDateTime(
		inventoryMapByDate,
	);
	const sortedInventoryDates = new List(
		inventoryMap.keySeq().toArray().sort(),
	);
	const tourMap = formatTourData(tours);
	const inventoryStructure = computeInventoryStructure({
		inventoryMap,
		sortedInventoryDates,
		tourMap,
	});
	return new Pricing(
		fromJS({
			tours,
			tourMap,
			inventoryMap,
			inventoryMapByDateTime,
			sortedInventoryDates,
			inventoryStructure,
			...otherPricingProps,
		}),
	);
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
			} = DateUtils.toLocalDateTime(
				startDate,
				startTime,
				inventoryTimeZone,
			);
			const { time: localOriginalStartTime } = DateUtils.toLocalDateTime(
				startDate,
				originalStartTime,
				inventoryTimeZone,
			);
			const { time: localEndTime } = DateUtils.toLocalDateTime(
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

export const pricingStore = (state = initialState, action) => {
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
				productId,
				pricingJSON,
				isDigitalExperience,
				inventoryTimeZone,
			} = action;
			const finalPricingJSON = isDigitalExperience
				? convertInventoryToLocalTime(pricingJSON, inventoryTimeZone)
				: pricingJSON;
			const pricing = createPricingFromJson(finalPricingJSON);
			return state
				.setIn(['byProductId', String(productId)], pricing)
				.setIn(
					['byProductIdCopy', String(productId)],
					createPricingFromJson(pricingJSON),
				)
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
