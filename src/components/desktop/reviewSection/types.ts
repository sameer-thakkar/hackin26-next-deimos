import type { TReviewCountries } from 'Components/common/aggregatedCountries/interface';
import type {
	TFetchReviewsCallback,
	TProps as TTravelerMediaProps,
} from 'Components/common/travelerMediaTiles/interface';

import type { TReviewMediasResponse } from 'ReduxTypes/review';

export type TReviewSectionProps = {
	product?: any;
	params?: any;
	lang?: string;
	userReviews?: any;
	collapsed?: boolean;
	compactHeader?: boolean;
	showCount?: number;
	totalReviews?: number;
	onShowAllClick?: () => void;
	showSortOption?: boolean;
	travelerMediaData?: TTravelerMediaProps;
	fetchTravelerMedia?: TFetchReviewsCallback;
	reviewCountries?: TReviewCountries;
	showPopup?: boolean;
	onlyShowPopup?: boolean;
	handleModalClose?: () => void;
};

export type TUseReviewsProps = {
	id: string;
	initialReviews?: TReviewMediasResponse['items'];
	initialShowCount?: number;
	ratingsSplit?: Record<number, number>;
	product: any;
};
