import { fetchProductCardsByCategory } from 'Services/products/fetchProductCardsByCategory';
import { fetchProductCardsByCityCode } from 'Services/products/fetchProductCardsByCity';
import { fetchProductCardsByCollection } from 'Services/products/fetchProductCardsByCollection';
import { fetchEntertainmentCollectionsMoreShowsProductCards } from 'Services/products/fetchProductCardsByCollectionMoreShows';
import { fetchProductCardsBySubcategory } from 'Services/products/fetchProductCardsBySubcategory';
import { fetchRecommendedProductCardsByCity } from 'Services/products/fetchRecommendedProductCardsByCity';
import type { TStateCreator } from 'Zustand/type';

import { mapOldToNewProductCardList } from 'Utils/converters/productCard';
import fetch from 'Utils/fetchWrapper';
import { getApiCDNBaseUrlV2 } from 'Utils/urlUtils';

import { SORT_MODE_KEY } from 'Constants/constants';

import type { TProductListLoaders } from './types';
import { generateProductListKey } from './utils';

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
		secondaryCityCode,
		mediaResourceType,
	}) => {
		try {
			const { result } = await fetchProductCardsByCollection({
				lang,
				currencyParam,
				collectionId,
				limit,
				offset,
				sortType,
				secondaryCityCode,
				mediaResourceType,
			});

			const { productCards } = result;
			const { items, total, nextOffset, nextUrl } = productCards;
			const finalKey =
				key ??
				generateProductListKey({
					identifier: collectionId,
					sortType,
					secondaryCityCode,
				});
			const {
				addProductList,
				setPaginationMetadata,
				setProductListDataLoaded,
			} = get();

			// Store products
			addProductList(finalKey, items);

			// Store pagination metadata
			setPaginationMetadata('productList', finalKey, {
				total,
				nextUrl: nextUrl || null,
				nextOffset: nextOffset || null,
			});

			setProductListDataLoaded(finalKey, true);
			return { total, nextOffset, nextUrl };
		} catch (err) {
			const finalKey =
				key ??
				generateProductListKey({
					identifier: collectionId,
					sortType,
					secondaryCityCode,
				});
			const { setProductListDataLoaded } = get();
			setProductListDataLoaded(finalKey, true);
			throw err;
		}
	},
	loadEntertainmentCollectionsMoreShowsProducts: async ({
		key,
		lang,
		currencyParam,
		collectionId = '',
		limit,
		offset = 0,
		sortType = SORT_MODE_KEY.POPULARITY,
		secondaryCityCode,
		mediaResourceType,
	}) => {
		const { result } =
			await fetchEntertainmentCollectionsMoreShowsProductCards({
				lang,
				currencyParam,
				collectionId,
				limit,
				offset,
				sortType,
				secondaryCityCode,
				mediaResourceType,
			});

		const { productCards } = result;
		const { items, total, nextOffset, nextUrl } = productCards;
		const finalKey =
			key ??
			generateProductListKey({
				identifier: collectionId,
				sortType,
				secondaryCityCode,
			});
		const { addProductList, setPaginationMetadata } = get();

		// Store products
		addProductList(finalKey, items);

		// Store pagination metadata
		setPaginationMetadata('productList', finalKey, {
			total,
			nextUrl: nextUrl || null,
			nextOffset: nextOffset || null,
		});

		return { total, nextOffset, nextUrl };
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
		mediaResourceType,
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
			mediaResourceType,
		});
		const { productCards } = result;
		const { items, nextOffset, total, nextUrl } = productCards;
		const finalKey = key ?? `${cityCode}-${sortType}-${filterType}`;
		const { addProductList, setPaginationMetadata } = get();

		// Store products
		addProductList(finalKey, items);

		// Store pagination metadata
		setPaginationMetadata('productList', finalKey, {
			total,
			nextUrl: nextUrl || null,
			nextOffset: nextOffset || null,
		});

		return { nextOffset, total, nextUrl };
	},
	loadRecommendedProductsByCity: async ({
		key,
		lang,
		currencyParam,
		cityCode,
		limit,
		sortType = SORT_MODE_KEY.RECOMMENDED,
		mediaResourceType,
	}) => {
		const result = await fetchRecommendedProductCardsByCity({
			lang,
			currencyParam,
			cityCode,
			limit,
			sortType,
			mediaResourceType,
		});
		const { pageData } = result;
		const { items, nextOffset, total, nextUrl } = pageData;
		const { addProductList, setPaginationMetadata } = get();

		// Store products
		addProductList(
			key,
			items.map((item: any) => mapOldToNewProductCardList(item, lang)),
		);

		// Store pagination metadata
		setPaginationMetadata('productList', key, {
			total,
			nextUrl: nextUrl || null,
			nextOffset: nextOffset || null,
		});

		return { nextOffset, total, nextUrl };
	},
	loadProductsByCategoryId: async ({
		key,
		lang,
		currencyParam,
		categoryId = '',
		limit,
		offset = 0,
		sortType = SORT_MODE_KEY.POPULARITY,
		mediaResourceType,
	}) => {
		const { result } = await fetchProductCardsByCategory({
			lang,
			currencyParam,
			categoryId,
			limit,
			offset,
			sortType,
			mediaResourceType,
		});

		const { productCards } = result;
		const { items, total, nextOffset, nextUrl } = productCards;
		const finalKey =
			key ?? generateProductListKey({ identifier: categoryId, sortType });
		const { addProductList, setPaginationMetadata } = get();
		addProductList(finalKey, items);
		setPaginationMetadata('productList', finalKey, {
			total,
			nextUrl: nextUrl || null,
			nextOffset: nextOffset || null,
		});
	},
	loadProductsBySubcategoryId: async ({
		key,
		lang,
		currencyParam,
		subcategoryId = '',
		limit,
		offset = 0,
		sortType = SORT_MODE_KEY.POPULARITY,
		mediaResourceType,
	}) => {
		const { result } = await fetchProductCardsBySubcategory({
			lang,
			currencyParam,
			subcategoryId,
			limit,
			offset,
			sortType,
			mediaResourceType,
		});

		const { productCards } = result;
		const { items, total, nextOffset, nextUrl } = productCards;
		const finalKey =
			key ??
			generateProductListKey({ identifier: subcategoryId, sortType });
		const { addProductList, setPaginationMetadata } = get();
		addProductList(finalKey, items);
		setPaginationMetadata('productList', finalKey, {
			total,
			nextUrl: nextUrl || null,
			nextOffset: nextOffset || null,
		});
	},
	loadProductsByEndpoint: async ({
		key,
		endpoint,
		limit,
		offset = 0,
		currency,
		lang,
	}) => {
		try {
			// Get base URL using getApiCDNBaseUrlV2
			const baseUrl = getApiCDNBaseUrlV2({});

			// Parse existing endpoint URL
			const url = new URL(endpoint, baseUrl);

			// Update pagination query params while preserving all others
			url.searchParams.set('limit', String(limit));
			url.searchParams.set('offset', String(offset));

			// Override currency and lang if provided
			if (currency) url.searchParams.set('currency', currency);
			if (lang) url.searchParams.set('language', lang);

			const response = await fetch(url.toString());
			const { result } = await response.json();

			const { productCards } = result;
			const { items, total, nextOffset, nextUrl } = productCards;

			const {
				addProductList,
				setPaginationMetadata,
				setProductListDataLoaded,
			} = get();

			// Store products (key should be provided by caller)
			if (key) {
				addProductList(key, items);

				// Store pagination metadata
				setPaginationMetadata('productList', key, {
					total,
					nextUrl: nextUrl || null,
					nextOffset: nextOffset || null,
				});

				setProductListDataLoaded(key, true);
			}

			return { total, nextOffset, nextUrl };
		} catch (err) {
			if (key) {
				const { setProductListDataLoaded } = get();
				setProductListDataLoaded(key, true);
			}
			throw err;
		}
	},
});
