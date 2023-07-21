import type {
	TReducedReviewWithMedia,
	TReviewMedia,
} from 'ReduxTypes/travelerMedia';

export type TFetchReviewsCallback = (
	id: string | number,
	offset?: number,
	limit?: number,
) => void;

export type TProps = {
	fetchReviews?: TFetchReviewsCallback;
	total?: number;
	nextOffset?: number;
	tgid?: string | number;
	lang?: string;
	isUsingDifferentLanguage?: boolean;
	isFetching: boolean;
	isDesktop?: boolean;
	reviews?: TReducedReviewWithMedia[];
};

export type TReviewMediaMappedToReview = TReviewMedia & {
	reviewIndex: number;
	mediaIndex: number;
};
