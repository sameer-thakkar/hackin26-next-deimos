import { evaluateReviewStoreKey } from 'Utils/reviewUtils';

import { reviewActions } from 'Actions/review';

const initialState = {
	byTgIdAndFilter: {},
	byCategoryId: {},
	status: { isFetching: { byTgIdAndFilter: {} } },
};

// @ts-expect-error TS(7006): Parameter 'action' implicitly has an 'any' type.
export const reviewStore = (state = initialState, action) => {
	switch (action.type) {
		case reviewActions.REQUEST_REVIEWS: {
			const { tgId, filterType } = action;
			return {
				...state,
				status: {
					...state.status,
					isFetching: {
						...state.status.isFetching,
						byTgIdAndFilter: {
							...state.status.isFetching.byTgIdAndFilter,
							...{},
							[evaluateReviewStoreKey(tgId, filterType)]: true,
						},
					},
				},
			};
		}

		case reviewActions.RECEIVE_REVIEWS_BY_TGID: {
			const { reviews, tgId, filterType = '' } = action;
			const { items } = reviews;
			const reviewObj = items.map((item: any) => item);
			const reviewsMap = state?.byTgIdAndFilter;
			return {
				...state,
				status: {
					...state.status,
					isFetching: {
						...state.status.isFetching,
						byTgId: {
							...(state.status.isFetching as any).byTgId,
							[evaluateReviewStoreKey(tgId, filterType)]: false,
						},
					},
				},
				byTgIdAndFilter: {
					...reviewsMap,
					[evaluateReviewStoreKey(tgId, filterType)]: reviewObj,
				},
			};
		}
		case reviewActions.RECEIVE_REVIEWS_BY_CATEGORY_ID: {
			const { reviews, categoryId } = action;
			const { items } = reviews;
			const reviewObj = items.map((item: any) => item);
			return {
				...state,

				byCategoryId: {
					...state['byCategoryId'],
					[categoryId]: reviewObj,
				},
			};
		}
		default:
			return state;
	}
};
