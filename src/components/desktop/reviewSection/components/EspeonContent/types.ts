import type {
	EReviewRatingFilter,
	EReviewSortType,
} from '@headout/espeon/types';

import type { TReviewCountries } from 'Components/common/aggregatedCountries/interface';

import type { TReviewMediasResponse } from 'ReduxTypes/review';

export type TDisplayConfig = {
	exposeRatings?: boolean;
	exposeSorting?: boolean;
	exposeFiltering?: boolean;
	exposeLoadMore?: boolean;
	exposeCountryBanner?: boolean;
};

export type TReviewContentProps = {
	collapsed: boolean;
	id: string;
	userReviews: TReviewMediasResponse['items'];
	initialShowCount?: number;
	reviewCountries?: TReviewCountries;
	product: any;
	lang: string;
	showPopup: boolean;
	onShowAllClick?: () => void;
	onReviewFilterChange?: (filter: EReviewRatingFilter | null) => void;
	onReviewSortChange?: (sort: EReviewSortType | null) => void;
	onMediaFilterChange?: (hasMediaFilter: boolean) => void;
	onReviewsUpdate?: (reviews: TReviewMediasResponse['items']) => void;
	initialMediaFilter?: boolean;
	initialReviewSortType?: EReviewSortType | null;
	initialReviewRatingFilter?: EReviewRatingFilter | null;
	shouldAutoFetchOnOpen?: boolean;
};

export interface IUseEspeonReviewsProps {
	// Product and ID
	product?: any;
	id: string | number;

	// Reviews data
	userReviews?: any[];
	reviewCountries?: any;

	// Language
	language: string;

	// Display configuration
	exposeRatings?: boolean;
	exposeLoadMore?: boolean;
	exposeFiltering?: boolean;
	exposeSorting?: boolean;
	exposeCountryBanner?: boolean;

	// Initial values
	initialReviewRatingFilter?: EReviewRatingFilter | null;
	initialReviewSortType?: EReviewSortType | null;
	initialMediaFilter?: boolean;
	initialShowCount?: number;

	// Callbacks
	onReviewFilterChange?: (filter: EReviewRatingFilter | null) => void;
	onReviewSortChange?: (sort: EReviewSortType | null) => void;
	onMediaFilterChange?: (hasMediaFilter: boolean) => void;

	// Modal configuration
	showPopup?: boolean;
	collapsed?: boolean;
	onShowAllClick?: () => void;
	shouldAutoFetchOnOpen?: boolean;

	// Platform specific
	isMobile?: boolean;
	reduxState?: any;
}
