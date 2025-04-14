import type { TReducedReviewWithMedia } from 'ReduxTypes/travelerMedia';

export type TProps = {
	reviewIndex: number;
	mediaIndex: number;
	reviews: TReducedReviewWithMedia[];
	hideCarousel?: () => void;
	onUpdateReviewIndex?: (reviewIndex: number) => void;
	onUpdateMediaIndex?: (mediaIndex: number) => void;
	isDesktop?: boolean;
	skipFullscreen?: boolean;
};
