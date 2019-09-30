import { fromJS, List, Map } from 'immutable';
import { reviewActions } from 'Actions/review';
import { ReviewStore } from 'Models/store/review';
import ReviewUtils from 'Utils/reviewUtils';
import Review from 'Models/review';

const initialState = new ReviewStore({
	byTgIdAndFilter: fromJS({}),
	byCategoryId: fromJS({}),
	status: fromJS({ isFetching: { byTgIdAndFilter: {} } }),
});

export const reviewStore = (state = initialState, action) => {
	switch (action.type) {
		case reviewActions.REQUEST_REVIEWS: {
			const { tgId, filterType } = action;
			return state.mergeIn(
				['status', 'isFetching', 'byTgIdAndFilter'],
				new Map().set(
					ReviewUtils.evaluateReviewStoreKey(tgId, filterType),
					true,
				),
			);
		}

		case reviewActions.RECEIVE_REVIEWS_BY_TGID: {
			const { reviews, tgId, filterType } = action;
			const { items } = reviews;
			const reviewObj = List(items.map(item => new Review(fromJS(item))));
			return ReviewUtils.setReviewsToStore(
				state,
				tgId,
				filterType,
				reviewObj,
			).mergeIn(
				['status', 'isFetching', 'byTgId'],
				new Map().set(
					ReviewUtils.evaluateReviewStoreKey(tgId, filterType),
					false,
				),
			);
		}
		case reviewActions.RECEIVE_REVIEWS_BY_CATEGORY_ID: {
			const { reviews, categoryId } = action;
			const { items } = reviews;
			const reviewObj = List(items.map(item => new Review(fromJS(item))));
			return state.setIn(['byCategoryId', categoryId], reviewObj);
		}
		default:
			return state;
	}
};
