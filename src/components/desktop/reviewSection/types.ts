import type { MutableRefObject } from 'react';

import type { TModalRef } from '@headout/espeon/components/common/Modal';
import type { TSupportedLanguageCode } from '@headout/espeon/constants/localisation';
import type {
	EReviewRatingFilter,
	EReviewSortType,
} from '@headout/espeon/types';

import type { TReviewCountries } from 'Components/common/aggregatedCountries/interface';
import type {
	TFetchReviewsCallback,
	TProps as TTravelerMediaProps,
} from 'Components/common/travelerMediaTiles/interface';

import type { TReviewMediasResponse } from 'ReduxTypes/review';

export type TReviewSectionProps = {
	product?: any;
	params?: any;
	lang?: TSupportedLanguageCode;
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
	modalController?: MutableRefObject<TModalRef>;
	showInitialReviewProps?: boolean;
	isPopupOpen?: boolean;
};

type TUseReviewsProps = {
	id: string;
	initialReviews?: TReviewMediasResponse['items'];
	initialShowCount?: number;
	ratingsSplit?: Record<number, number>;
	product: any;
	onReviewFilterChange?: (filter: EReviewRatingFilter | null) => void;
	onReviewSortChange?: (sort: EReviewSortType | null) => void;
	onMediaFilterChange?: (hasMediaFilter: boolean) => void;
	onReviewsUpdate?: (reviews: TReviewMediasResponse['items']) => void;
	initialMediaFilter?: boolean;
	initialReviewSortType?: EReviewSortType | null;
	initialReviewRatingFilter?: EReviewRatingFilter | null;
};
