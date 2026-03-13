import type { TReview } from 'Zustand/entityTypes/review';
import type { TStateCreator } from 'Zustand/type';

import type { TReviewsSliceActions } from './types';

export const reviewsStoreActions: TStateCreator<
	TReviewsSliceActions
> = set => ({
	addReviews: (reviews: TReview[]) =>
		set(state => {
			reviews.forEach(review => {
				state.reviews[review.id] = review;
			});
		}),
	addReview: (review: TReview) =>
		set(state => {
			state.reviews[review.id] = review;
		}),

	setReviewsDataLoaded: (key: string, loaded: boolean) =>
		set(state => {
			state.reviewsDataLoaded[key] = loaded;
		}),
});
