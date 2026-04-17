import type { TReview } from 'Zustand/entityTypes/review';
import type { TStateCreator } from 'Zustand/type';

import type { TReviewList, TReviewListActions } from './types';

export const reviewListStoreActions: TStateCreator<
	TReviewListActions
> = set => ({
	setReviewList: (reviewList: TReviewList) => set({ reviewList }),
	addReviewList: (key: string, reviews: TReview[]) => {
		set(state => {
			if (!state.reviewList[key]) {
				state.reviewList[key] = [];
			}

			const existingReviewIds = state.reviewList[key]!;

			reviews.forEach(review => {
				const id = String(review.id);
				state.reviews[id] = review;
				if (!existingReviewIds.includes(id)) {
					existingReviewIds.push(id);
				}
			});
		});
	},
});
