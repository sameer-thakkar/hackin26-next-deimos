import { TReducedReviewWithMedia } from 'ReduxTypes/travelerMedia';

export type TProps = {
	reviewIndex: number;
	mediaIndex: number;
	reviews: TReducedReviewWithMedia[];
	hideCarousel?: () => void;
	updateReviewIndexTo?: (reviewIndex: number) => void;
	updateMediaIndexTo?: (mediaIndex: number) => void;
	isDesktop?: boolean;
};
