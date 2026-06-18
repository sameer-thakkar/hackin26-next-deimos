import type { NextRouter } from 'next/router';
import type { TCitiesMap, TCity } from 'Zustand/entityTypes/city';
import type { TProductMeetingPointDetailsSliceState } from 'Zustand/slices/productMeetingPointDetails/type';

import type { TPinnedReviewsConfig, TReview } from '@headout/espeon/types';

import type { Itinerary } from 'Containers/common/Itinerary/interface';

import type { TIntlAdapter } from 'I18n/types';

export type TProductPageZState = {
	productMeetingPointDetails: TProductMeetingPointDetailsSliceState['productMeetingPointDetails'];
	cities: TCitiesMap;
	currentCityCode: string | null;
	nearByCities: Record<string, string[]>;
};

export type TProductPageElementsProps = {
	cities?: TCitiesMap;
	cityCode?: string | null;
	currentCity?: TCity | null;
	currentCityCode?: string | null;
	product?: any;
	reviews?: any;
	topReviews?: any;
	id?: string;
	lang?: string;
	langDisplayName?: string;
	params?: any;
	location?: any;
	user?: any;
	query?: any;
	resetBookingStore: (...args: any[]) => any;
	changePage: (...args: any[]) => any;
	fetchProduct: (...args: any[]) => any;
	fetchCalendarInventories: (...args: any[]) => any;
	fetchLinkedCalendarInventories: (...args: any[]) => any;
	setBookingStage: (...args: any[]) => any;
	changeCity: (...args: any[]) => any;
	setBookingVariantId: (...args: any[]) => any;
	changeLocalizedContentLanguage: (payload: { lang: string }) => void;
	host: string;
	variantId?: number;
	countryCode?: string;
	inventoryData?: any;
	hsid?: string;
	isSeatmap?: boolean;
	isBot?: boolean;
	poiInfo?: any;
	itineraryData?: Itinerary[];
	languageCode: string;
	router: NextRouter;
	booking?: any;
	pinnedReviews?: TReview[];
	pinnedReviewsConfig?: TPinnedReviewsConfig;
	hideHeadoutCarousel?: boolean;
	hideDownloadSection?: boolean;
	zState: TProductPageZState;
	intl: TIntlAdapter;
	isGeoRestricted: boolean;
};

export type TProductPageCityStateArgs = {
	zState: TProductPageZState;
	product: any;
	routeCityCode?: string | null;
};
