import type { TCollection } from 'Zustand/entityTypes/collection';
import type { TProduct } from 'Zustand/entityTypes/product';

export type TSearchFilterItem = {
	id: number | string;
	code: string;
	name: string;
};

export type TProductCardsBucketKey =
	| 'searchProductCards'
	| 'searchWorldwideProductCards';

export type TSearchProductCardsBucket = {
	items: string[];
	isLoaded: boolean;
	isLoading: boolean;
};

export type TSearchCollectionCardsBucket = {
	items: string[];
	isLoaded: boolean;
	isLoading: boolean;
};

export type TSearchProductCardFilters = {
	cities: TSearchFilterItem[];
	subcategories: TSearchFilterItem[];
	isLoaded: boolean;
	isLoading: boolean;
};

export type TSearchMode = 'city' | 'worldwide' | null;

export type TSearchResultsState = {
	searchProductCards: TSearchProductCardsBucket;
	searchWorldwideProductCards: TSearchProductCardsBucket;
	searchCollectionCards: TSearchCollectionCardsBucket;
	searchProductCardFilters: TSearchProductCardFilters;
	searchMode: TSearchMode;
};

export type TSearchResultsActions = {
	setSearchProductCards: (products: TProduct[], isLoaded: boolean) => void;
	appendSearchProductCards: (products: TProduct[]) => void;
	setSearchWorldwideProductCards: (
		products: TProduct[],
		isLoaded: boolean,
	) => void;
	appendSearchWorldwideProductCards: (products: TProduct[]) => void;
	setSearchCollectionCards: (
		collections: TCollection[],
		isLoaded: boolean,
	) => void;
	appendSearchCollectionCards: (collections: TCollection[]) => void;
	setSearchProductCardFilters: (
		filters: Pick<TSearchProductCardFilters, 'cities' | 'subcategories'>,
		isLoaded: boolean,
	) => void;
	setSearchProductCardsLoading: (isLoading: boolean) => void;
	setSearchWorldwideProductCardsLoading: (isLoading: boolean) => void;
	setSearchCollectionCardsLoading: (isLoading: boolean) => void;
	setSearchProductCardFiltersLoading: (isLoading: boolean) => void;
	setSearchMode: (mode: TSearchMode) => void;
	resetSearchResults: () => void;
};

export type TLoadSearchProductCardsParams = {
	query: string;
	language: string;
	currencyParam?: string;
	city?: string;
	filterCities?: string[];
	filterSubcategoryIds?: (number | string)[];
	offset?: number;
	limit?: number;
	isLoadMore?: boolean;
	signal?: AbortSignal;
};

export type TLoadSearchWorldwideProductCardsParams = {
	query: string;
	language: string;
	currencyParam?: string;
	excludeCities?: string[];
	offset?: number;
	limit?: number;
	isLoadMore?: boolean;
};

export type TLoadSearchCollectionCardsParams = {
	query: string;
	language: string;
	currencyParam?: string;
	city?: string;
	offset?: number;
	limit?: number;
	isLoadMore?: boolean;
};

export type TLoadSearchProductCardFiltersParams = {
	query: string;
	language: string;
	currencyParam?: string;
	city?: string;
};

export type TSearchPaginationResult = {
	total: number;
	nextOffset: number | null;
	nextUrl: string | null;
};

export type TLoadSearchOrchestratorParams = {
	query: string;
	language: string;
	currencyParam?: string;
	cityCode?: string;
	filterCities?: string[];
	filterSubcategoryIds?: (number | string)[];
};

export type TSearchResultsLoaders = {
	loadSearchProductCards: (
		params: TLoadSearchProductCardsParams,
	) => Promise<TSearchPaginationResult>;
	loadSearchWorldwideProductCards: (
		params: TLoadSearchWorldwideProductCardsParams,
	) => Promise<TSearchPaginationResult>;
	loadSearchCollectionCards: (
		params: TLoadSearchCollectionCardsParams,
	) => Promise<TSearchPaginationResult>;
	loadSearchProductCardFilters: (
		params: TLoadSearchProductCardFiltersParams,
	) => Promise<void>;
	loadProductCardsWithCityContext: (
		params: TLoadSearchOrchestratorParams & { cityCode: string },
	) => Promise<void>;
	loadProductCardsWithWorldwideContext: (
		params: TLoadSearchOrchestratorParams,
	) => Promise<void>;
};

export type TSearchResultsSlice = TSearchResultsState &
	TSearchResultsActions &
	TSearchResultsLoaders;

export type TFilterGroup = {
	type: string;
	items: TSearchFilterItem[];
};
