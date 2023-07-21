import { evaluateReviewStoreKey } from 'Utils/reviewUtils';

import { ActionTypes } from 'Actions/actions';
import type { TResponse } from 'ReduxTypes/travelerMedia';

const initialState = {
	byTgIdAndFilter: {},
	status: { isFetching: { byTgIdAndFilter: {} } },
};

export const travelerMediaStore = (
	state = initialState,
	action: {
		type?: string;
		payload: {
			tgId?: string | number;
			filterType?: string;
			travelerMedia?: TResponse;
		};
	},
) => {
	switch (action.type) {
		case ActionTypes.REQUEST_TRAVELER_MEDIA: {
			const { tgId, filterType } = action.payload;
			return {
				...state,
				status: {
					...state.status,
					isFetching: {
						...state.status.isFetching,
						byTgIdAndFilter: {
							...state.status.isFetching.byTgIdAndFilter,
							[evaluateReviewStoreKey(tgId, filterType)]: true,
						},
					},
				},
			};
		}

		case ActionTypes.RECEIVE_TRAVELER_MEDIA_BY_TGID: {
			const { travelerMedia, tgId, filterType = '' } = action.payload;
			if (!travelerMedia) return;
			const { items, total, nextOffset = total } = travelerMedia;
			const key = evaluateReviewStoreKey(tgId, filterType);

			return {
				...state,
				status: {
					...state.status,
					isFetching: {
						...state.status.isFetching,
						byTgIdAndFilter: {
							...state.status.isFetching.byTgIdAndFilter,
							[key]: false,
						},
					},
				},
				byTgIdAndFilter: {
					...state?.byTgIdAndFilter,
					[key]: {
						reviews: items,
						total,
						nextOffset,
					},
				},
			};
		}

		case ActionTypes.APPEND_TRAVELER_MEDIA_BY_TGID: {
			const { travelerMedia, tgId, filterType = '' } = action.payload;
			if (!travelerMedia) return;
			const { items, total, nextOffset = total } = travelerMedia;
			const key = evaluateReviewStoreKey(tgId, filterType);
			const currentReviews = [];
			const reviews = (state.byTgIdAndFilter as any)[key]?.reviews;
			const currentOffset =
				(state.byTgIdAndFilter as any)[key]?.nextOffset ?? 0;
			const isNext = nextOffset > currentOffset;

			if (reviews)
				currentReviews.push(
					...(state.byTgIdAndFilter as any)[key].reviews,
				);
			if (isNext) {
				/**
				 * doing this because of double API call on product page
				 * THIS SHOULD BE REMOVED.
				 */
				currentReviews.push(...items);
			}
			return {
				...state,
				status: {
					...state.status,
					isFetching: {
						...state.status.isFetching,
						byTgIdAndFilter: {
							...state.status.isFetching.byTgIdAndFilter,
							[key]: false,
						},
					},
				},
				byTgIdAndFilter: {
					...state?.byTgIdAndFilter,
					[key]: {
						reviews: currentReviews,
						total,
						nextOffset: Math.max(nextOffset, currentOffset),
					},
				},
			};
		}
		default:
			return state;
	}
};
