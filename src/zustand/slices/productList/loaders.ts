import { fetchProductCardsByCityCode } from 'Services/products/fetchProductCardsByCity';
import { fetchProductCardsByCollection } from 'Services/products/fetchProductCardsByCollection';
import type { TStateCreator } from 'Zustand/type';

import { SORT_MODE_KEY } from 'Constants/constants';

import type { TProductListLoaders } from './types';

export const productListStoreLoaders: TStateCreator<TProductListLoaders> = (
	_,
	get,
) => ({
	loadProductsByCollectionId: async ({
		key,
		lang,
		currencyParam,
		collectionId = '',
		limit,
		offset = 0,
		sortType = SORT_MODE_KEY.POPULARITY,
	}) => {
		const { result } = await fetchProductCardsByCollection({
			lang,
			currencyParam,
			collectionId,
			limit,
			offset,
			sortType,
		});

		const { productCards } = result;
		const { items } = productCards;
		const finalKey = key ?? `${collectionId}-${sortType}`;
		const { addProductList } = get();
		addProductList(finalKey, items);
	},
	loadProductsByCity: async ({
		key,
		lang,
		cityCode = '',
		currencyParam,
		limit,
		offset,
		sortType = SORT_MODE_KEY.POPULARITY,
		filterType = '',
		subCategories = [],
	}) => {
		const { result } = await fetchProductCardsByCityCode({
			lang,
			cityCode,
			currencyParam,
			limit,
			offset,
			sortType,
			filterType,
			subCategories,
		});
		const { productCards } = result;
		const { items, nextOffset, total, nextUrl } = productCards;
		const finalKey = key ?? `${cityCode}-${sortType}-${filterType}`;
		const { addProductList } = get();
		addProductList(finalKey, items);
		return { nextOffset, total, nextUrl };
	},
});
