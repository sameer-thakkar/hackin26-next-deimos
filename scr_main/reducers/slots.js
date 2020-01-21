/* eslint-disable new-cap */
import { fromJS } from 'immutable';
import { slotsActions } from 'Actions/slots';
import Slots from 'Models/slots';
import { SlotsStore } from 'Models/store/slots';

const initialState = new SlotsStore({
	byProductId: fromJS({}),
	status: fromJS({ isFetching: {} }),
});

export const slotsStore = (state = initialState, action) => {
	switch (action.type) {
		case slotsActions.REQUEST_SLOTS: {
			const { productId } = action;
			return state.setIn(
				['status', 'isFetching', String(productId)],
				true,
			);
		}
		case slotsActions.RECEIVE_SLOTS: {
			const { productId, slotsJson } = action;
			return state
				.setIn(
					['byProductId', String(productId)],
					new Slots(fromJS(slotsJson)),
				)
				.setIn(['status', 'isFetching', String(productId)], false);
		}
		default:
			return state;
	}
};
