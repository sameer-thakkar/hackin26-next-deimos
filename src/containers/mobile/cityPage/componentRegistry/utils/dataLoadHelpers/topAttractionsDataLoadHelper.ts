import { fetchProductCardsByCollection } from 'Services/products/fetchProductCardsByCollection';
import { fetchRecommendedProductCardsByCity } from 'Services/products/fetchRecommendedProductCardsByCity';
import type { TCollection } from 'Zustand/entityTypes/collection';
import type { TProduct } from 'Zustand/entityTypes/product';
import type { TCitySection } from 'Zustand/slices/citySections/types';

import { MIN_COLLECTIONS_TO_DISPLAY_TOP_ATTRACTIONS } from 'Components/mobile/topAttractionSectionV2/constants';

import fetch from 'Utils/fetchWrapper';
import { addQueryParamsToUrl, getApiCDNBaseUrlV2 } from 'Utils/urlUtils';

import { SORT_MODE_KEY } from 'Constants/constants';

export const topAttractionsDataLoader = async (props: {
	cityCode: string;
	section: TCitySection;
	storeLoadedData?: (data: any) => void;
	isBot?: boolean;
	currencyParam: string;
	lang: string;
}) => {
	const { section, storeLoadedData, isBot, currencyParam, lang, cityCode } =
		props;
	const { endpoint } = section;
	const baseUrl = `${getApiCDNBaseUrlV2()}${endpoint}`;
	const url = lang
		? addQueryParamsToUrl(baseUrl, { language: lang.toUpperCase() })
		: baseUrl;
	const response = await fetch(url);
	const collectionData = await response.json();
	const { result } = collectionData;
	const { collectionCards } = result;
	const { items } = collectionCards;
	let topAttractionsData = null;
	// If the number of collections is less than the minimum criteria to display top attractions, load the top experiences section data as fallback for consistent UI
	if (items.length < MIN_COLLECTIONS_TO_DISPLAY_TOP_ATTRACTIONS) {
		topAttractionsData = await fetchRecommendedProductCardsByCity({
			lang,
			currencyParam,
			cityCode: cityCode,
			sortType: SORT_MODE_KEY.RECOMMENDED,
		});
	}
	if (!isBot) {
		storeLoadedData?.({
			collectionData,
			productData: null,
			topAttractionsData,
		});
		return {
			collectionData,
			productData: null,
			topAttractionsData,
		};
	}
	// If its a bot, then load the collection products
	const productsPromiseList: Promise<any>[] = items.map(
		(item: TCollection) => {
			return fetchProductCardsByCollection({
				lang,
				currencyParam,
				collectionId: String(item.id),
				limit: 6,
				offset: 0,
			});
		},
	);
	const collectionProducts = await Promise.all(productsPromiseList);
	const productsMap: Record<string, TProduct[]> = {};
	collectionProducts.forEach((products, index) => {
		const key = `${items[index].id}-${SORT_MODE_KEY.POPULARITY}`;
		productsMap[key] = products;
	});
	storeLoadedData?.({
		collectionData,
		productData: productsMap,
		topAttractionsData,
	});
	return {
		collectionData,
		productData: productsMap,
		topAttractionsData,
	};
};
