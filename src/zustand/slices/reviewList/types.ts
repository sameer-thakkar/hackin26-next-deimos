import type { TReview } from 'Zustand/entityTypes/review';

export type TReviewListState = {
	reviewList: TReviewList;
};

export type TReviewListActions = {
	setReviewList: (reviewList: TReviewList) => void;
	addReviewList: (key: string, reviews: TReview[]) => void;
};

export type TReviewListLoaders = {
	loadGlobalReviews: (language: string, limit?: number) => Promise<void>;
};

export type TReviewListSlice = TReviewListState &
	TReviewListActions &
	TReviewListLoaders;

export type TReviewList = {
	[key: string]: string[];
};
