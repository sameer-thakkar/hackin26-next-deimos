import type { TProduct } from 'Zustand/entityTypes/product';

export type TProductListState = {
	productList: TProductList;
};

export type TProductListActions = {
	setProductList: (productList: TProductList) => void;
	addProductList: (key: string, products: TProduct[]) => void;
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
	}) => Promise<void>;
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
	}) => Promise<{ nextOffset: number; total: number; nextUrl: string }>;
	loadRecommendedProductsByCity: (params: {
		key: string;
		lang: string;
		currencyParam: string;
		cityCode: string;
		sortType?: string;
		limit?: string | number;
	}) => Promise<{ nextOffset: number; total: number; nextUrl: string }>;
};

export type TProductListSlice = TProductListState &
	TProductListActions &
	TProductListLoaders;

export type TProductList = {
	[key: string]: string[];
};
