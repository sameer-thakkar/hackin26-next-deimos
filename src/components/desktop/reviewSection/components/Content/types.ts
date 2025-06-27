import type { MutableRefObject } from 'react';

import type { TModalRef } from '@headout/espeon/components/common/Modal';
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

export type TReviewContentProps = {
	collapsed: boolean;
	isPopUp: boolean;
	id: string;
	userReviews: TReviewMediasResponse['items'];
	initialShowCount?: number;
	reviewCountries?: TReviewCountries;
	product: any;
	travelerMediaData?: TTravelerMediaProps;
	fetchTravelerMedia?: TFetchReviewsCallback;
	lang: string;
	compactHeader?: boolean;
	showPopup: boolean;
	totalReviews: number;
	modalRef?: MutableRefObject<TModalRef | null>;
	onShowAllClick?: () => void;
	onReviewFilterChange?: (filter: EReviewRatingFilter | null) => void;
	onReviewSortChange?: (sort: EReviewSortType | null) => void;
	onMediaFilterChange?: (hasMediaFilter: boolean) => void;
	onReviewsUpdate?: (reviews: TReviewMediasResponse['items']) => void;
	initialMediaFilter?: boolean;
	initialReviewSortType?: EReviewSortType | null;
	initialReviewRatingFilter?: EReviewRatingFilter | null;
};
