import type { TReview } from 'Zustand/entityTypes/review';

export type TReviewsSliceState = {
	reviews: {
		[id: string]: TReview;
	};
	reviewsDataLoaded: Record<string, boolean>;
};

export type TReviewsSliceActions = {
	addReviews: (reviews: TReview[]) => void;
	addReview: (review: TReview) => void;
	setReviewsDataLoaded: (key: string, loaded: boolean) => void;
};

export type TReviewsLoaders = {
	loadReviewsByCollection: (params: {
		collectionId: string;
		language: string;
		secondaryCity?: string;
		limit?: number;
		offset?: number;
	}) => Promise<any>;
};

export type TReviewsSlice = TReviewsSliceState &
	TReviewsSliceActions &
	TReviewsLoaders;
