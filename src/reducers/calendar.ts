import { ActionTypes } from 'Actions/actions';

const initialState = {
	byProductId: {},
	byTourId: {},
	isFetching: {},
};

const getInventoryStructure = ({ multiTour, multiDate, multiTime }) => {
	return `${multiDate ? 'MD' : 'SD'}_${multiTour ? 'Mt' : 'St'}_${
		multiTime ? 'MT' : 'ST'
	}`;
};

export const calendarInvsStore = (state = initialState, action) => {
	const { type, payload } = action;

	switch (type) {
		case ActionTypes.REQUEST_CALENDAR_INVENTORIES:
			const { id, tourId } = payload;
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
			const inventoryStructure = getInventoryStructure({
				multiTour,
				multiDate,
				multiTime,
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
