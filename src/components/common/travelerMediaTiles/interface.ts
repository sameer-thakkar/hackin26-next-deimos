import type { TReviewMedia } from 'ReduxTypes/review';
import type { TReducedReviewWithMedia } from 'ReduxTypes/travelerMedia';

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
	isOnSelectPage?: boolean;
	isInModal?: boolean;
	slidesToShow?: number;
	slidesToScrollBy?: number;
};

export type TReviewMediaMappedToReview = TReviewMedia & {
	reviewIndex: number;
	mediaIndex: number;
};

export type TCarouselItemProps = Omit<TReviewMedia, 'fileSize' | 'fileType'> & {
	isLoaded: boolean;
	onLoad: () => void;
	onClick: () => void;
	reviewIndex: number;
	mediaIndex: number;
	isOnSelectPage?: boolean;
};
