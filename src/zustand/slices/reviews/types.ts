import type { TReview } from 'Zustand/entityTypes/review';

export type TReviewsSliceState = {
	reviews: {
		[id: string]: TReview;
	};
};

export type TReviewsSliceActions = {
	addReviews: (reviews: TReview[]) => void;
	addReview: (review: TReview) => void;
};

export type TReviewsSlice = TReviewsSliceState & TReviewsSliceActions;
