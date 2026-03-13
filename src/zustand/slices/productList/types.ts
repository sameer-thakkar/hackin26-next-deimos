import type { TMediaResourceType, TProduct } from 'Zustand/entityTypes/product';

export type TProductListState = {
	productList: TProductList;
	productListDataLoaded: Record<string, boolean>;
};

export type TProductListActions = {
	setProductList: (productList: TProductList) => void;
	addProductList: (key: string, products: TProduct[]) => void;
	setProductListDataLoaded: (key: string, loaded: boolean) => void;
};

export type TProductListLoaders = {
	loadProductsByCollectionId: (params: {
		key?: string;
		lang: string;
		currencyParam: string;
		sortType?: string;
		limit?: string | number;
		offset?: string | number;
		collectionId?: string;
		secondaryCityCode?: string;
		mediaResourceType?: TMediaResourceType;
	}) => Promise<{ nextOffset: number; total: number; nextUrl: string }>;
	loadEntertainmentCollectionsMoreShowsProducts: (params: {
		key?: string;
		lang: string;
		currencyParam: string;
		sortType?: string;
		limit?: string | number;
		offset?: string | number;
		collectionId?: string;
		secondaryCityCode?: string;
		mediaResourceType?: TMediaResourceType;
	}) => Promise<{ nextOffset: number; total: number; nextUrl: string }>;
	loadProductsByCity: (params: {
		key?: string;
		lang?: string;
		currencyParam?: string;
		cityCode?: string;
		sortType?: string;
		filterType?: string;
		limit?: string | number;
		offset?: string | number;
		subCategories?: (number | string)[];
		mediaResourceType?: TMediaResourceType;
	}) => Promise<{ nextOffset: number; total: number; nextUrl: string }>;
	loadRecommendedProductsByCity: (params: {
		key: string;
		lang: string;
		currencyParam: string;
		cityCode: string;
		sortType?: string;
		limit?: string | number;
		mediaResourceType?: TMediaResourceType;
	}) => Promise<{ nextOffset: number; total: number; nextUrl: string }>;
	loadProductsByCategoryId: (params: {
		key?: string;
		lang: string;
		currencyParam: string;
		sortType?: string;
		limit?: string | number;
		offset?: string | number;
		categoryId?: string;
		mediaResourceType?: TMediaResourceType;
	}) => Promise<void>;
	loadProductsBySubcategoryId: (params: {
		key?: string;
		lang: string;
		currencyParam: string;
		sortType?: string;
		limit?: string | number;
		offset?: string | number;
		subcategoryId?: string;
		mediaResourceType?: TMediaResourceType;
	}) => Promise<void>;
	loadProductsByEndpoint: (params: {
		key?: string;
		endpoint: string;
		limit: number;
		offset?: number;
		currency?: string;
		lang?: string;
	}) => Promise<{
		total: number;
		nextOffset: number | null;
		nextUrl: string | null;
	}>;
};

export type TProductListSlice = TProductListState &
	TProductListActions &
	TProductListLoaders;

export type TProductList = {
	[key: string]: string[];
};
