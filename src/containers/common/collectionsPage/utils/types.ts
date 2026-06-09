import type { NextPageContext } from 'next';
import type { AnyAction, Dispatch } from 'redux';
import type { TCollection } from 'Zustand/entityTypes/collection';
import type { TStoreState } from 'Zustand/type';

import type { TProductCard } from '@headout/espeon/types';

import type { TIntlAdapter } from 'I18n/types';

import type { TRootState } from 'ReduxTypes/rootState';

export type TBannerImageData =
	| Record<string, never>
	| { imageUrl: string; width: number; height: string | number };

export type TOpenGraphImageParams = {
	state: TRootState;
	id: string | number;
	url: string;
	title: string;
};

export type TOpenGraphImageResult = {
	url: string;
	title: string;
	imageData: TBannerImageData;
};

export type TCollectionsPageBaseLoaders = Pick<
	TStoreState,
	| 'loadCollection'
	| 'loadTopCollectionsByCity'
	| 'loadNearByCitiesByCity'
	| 'loadReviewsByCollection'
	| 'loadSimilarCollectionsByCollectionId'
	| 'loadCollectionRankingsByCity'
	| 'setCollectionProductCardsRatingsLabelVisibility'
	| 'loadBlogsByCollection'
	| 'loadCategoriesByCity'
	| 'changeCity'
>;

export type TPOICollectionsPageLoaders = TCollectionsPageBaseLoaders &
	Pick<
		TStoreState,
		| 'loadProductsByCollectionId'
		| 'loadPoisByCollectionId'
		| 'loadProductById'
	>;

export type TEntertainmentCollectionsPageLoaders = TCollectionsPageBaseLoaders &
	Pick<
		TStoreState,
		'loadCollectionSectionsMetadata' | 'loadProductsByEndpoint'
	>;

export type TDayTripCollectionsPageLoaders = TCollectionsPageBaseLoaders &
	Pick<
		TStoreState,
		| 'loadProductsByCollectionId'
		| 'loadProductById'
		| 'loadNearbyDestinationsByCityAndSubcategory'
		| 'loadPoisByCollectionId'
	>;

export type RedirectTargetPage = 'Category' | 'SubCategory' | 'Collection';

export type RedirectInfo = {
	targetPage: RedirectTargetPage;
	targetId: string | number;
	cityId?: string | number;
};

export type TGetRedirectUrlOptions = {
	lang?: string;
	queryParams?: Record<string, any>;
};

export type TGetPOICollectionsPageDataOptions = {
	cityCode: string;
	lang: string;
	currency: string;
	currencyParam: string;
	isBot?: boolean;
	loaders: TPOICollectionsPageLoaders;
	getState: () => TStoreState;
	dispatch: Dispatch<AnyAction>;
	req?: NextPageContext['req'];
	res?: NextPageContext['res'];
	query: Record<string, any>;
	isSecondaryCity?: boolean;
	collectionId: string;
	bypassCache?: string;
};

export type TGetEntertainmentCollectionsPageDataOptions = {
	isMobile: boolean;
	offset: number;
	cityCode: string;
	lang: string;
	currency: string;
	currencyParam: string;
	isBot?: boolean;
	loaders: TEntertainmentCollectionsPageLoaders;
	getState: () => TStoreState;
	dispatch: Dispatch<AnyAction>;
	req?: NextPageContext['req'];
	res?: NextPageContext['res'];
	deviceType: string;
	collectionId: string;
	bypassCache?: string;
};

export type TGetDayTripCollectionsPageDataOptions = {
	limit: number;
	collectionPrimaryCityCode: string;
	secondaryCityCode?: string;
	lang: string;
	currency: string;
	currencyParam: string;
	isBot?: boolean;
	loaders: TDayTripCollectionsPageLoaders;
	getState: () => TStoreState;
	dispatch: Dispatch<AnyAction>;
	req?: NextPageContext['req'];
	res?: NextPageContext['res'];
	query: Record<string, any>;
	collectionId: string;
	bypassCache?: string;
};

export type TBreadcrumbsParams = {
	collection: TCollection;
	cityDisplayName: string;
	cityUrlSlugs: any;
	lang: string;
	intl: Pick<TIntlAdapter, 'formatMessage'>;
	parentCollections?: Array<{
		displayName: string;
		urlSlugs: any;
		active: boolean;
	}>;
};

export type TBreadcrumbsResult = {
	linkTexts: string[];
	linkUrls: string[];
};

export type TRecentlyViewedCollection = {
	id: string | number;
	pageAsPath: string;
	displayName: string;
	cityCode: string;
	searchType: string;
	entityType: string;
	imageUrl: string;
	cityDisplayName: string;
	countryDisplayName?: string;
	cityPagePath?: string;
};

export type TCollectionPageViewParams = {
	collectionId: string | number;
	collectionType: string;
	collectionRank?: number;
	query?: {
		clusterId?: string | number;
	};
	countryCode?: string;
	lang: string;
	productCards: TProductCard[];
};

export type TCollectionHelmetDataParams = {
	collectionInfo: TCollection;
	urlSlugs: Record<string, string>;
	lang: string;
	query: Record<string, any>;
	supportedLanguages: string[];
	isCityNoIndex?: boolean;
	overrideNoIndexForOldQueryParams?: boolean;
	currentUrl: string;
	store: any;
	id: string | number;
	deviceType: string;
	zState: TStoreState;
	serverPayloadLongFormContent: Record<string, any>;
	messages?: Record<string, any>;
	getOpenGraphImageParamters: (
		params: TOpenGraphImageParams,
	) => TOpenGraphImageResult;
	productCardImageUrls?: string[];
	isEntertainment?: boolean;
};
