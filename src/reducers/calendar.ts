import { ActionTypes } from 'Actions/actions';

import { INVENTORY_STRUCTURE } from 'Constants/constants';

const initialState = {
	byProductId: {},
	byTourId: {},
	isFetching: {},
};

const getInventoryStructure = ({
	multiTour,
	multiDate,
	multiTime,
	isAvailable,
}: any) => {
	if (!isAvailable) return INVENTORY_STRUCTURE.UNAVAILABLE;

	return `${multiDate ? 'MD' : 'SD'}_${multiTour ? 'Mt' : 'St'}_${
		multiTime ? 'MT' : 'ST'
	}`;
};

export const calendarInvsStore = (state = initialState, action: any) => {
	const { type, payload } = action;

	switch (type) {
		case ActionTypes.REQUEST_CALENDAR_INVENTORIES:
			const { id, tourId } = payload;
			// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
			const fetchingStateForId = state.isFetching?.[String(id)];

			return {
				...state,
				isFetching: {
					...state.isFetching,
					[String(id)]: tourId
						? { ...fetchingStateForId, [String(tourId)]: true }
						: true,
				},
			};
		case ActionTypes.RECEIVE_CALENDAR_INVENTORIES: {
			const {
				id,
				tourId,
				inventoryMap,
				fromDate,
				toDate,
				currency,
				sortedInventoryDates,
				multiTour,
				multiDate,
				multiTime,
				flowType,
			} = payload;
			const isAvailable = sortedInventoryDates?.length > 0;
			const inventoryStructure = getInventoryStructure({
				multiTour,
				multiDate,
				multiTime,
				isAvailable,
			});
			const inventoryData = {
				inventoryMap,
				fromDate,
				toDate,
				currency,
				inventoryStructure,
				sortedInventoryDates,
				flowType,
			};
			// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
			const fetchingStateForId = state.isFetching?.[String(id)];
			return {
				...state,
				byProductId: !tourId
					? {
							...state.byProductId,
							[String(id)]: inventoryData,
					  }
					: { ...state.byProductId },
				byTourId: tourId
					? { ...state.byTourId, [String(tourId)]: inventoryData }
					: { ...state.byTourId },
				isFetching: {
					...state.isFetching,
					[String(id)]: tourId
						? { ...fetchingStateForId, [String(tourId)]: false }
						: false,
				},
			};
		}
		default:
			return state;
	}
};
