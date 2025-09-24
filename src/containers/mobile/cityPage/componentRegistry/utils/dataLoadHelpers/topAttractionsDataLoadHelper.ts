import { fetchProductCardsByCollection } from 'Services/products/fetchProductCardsByCollection';
import type { TCollection } from 'Zustand/entityTypes/collection';
import type { TProduct } from 'Zustand/entityTypes/product';
import type { TCitySection } from 'Zustand/slices/citySections/types';

import fetch from 'Utils/fetchWrapper';
import { getApiCDNBaseUrlV2 } from 'Utils/urlUtils';

import { SORT_MODE_KEY } from 'Constants/constants';

export const topAttractionsDataLoader = async (props: {
	section: TCitySection;
	storeLoadedData?: (data: any) => void;
	isBot?: boolean;
	currencyParam: string;
	lang: string;
}) => {
	const { section, storeLoadedData, isBot, currencyParam, lang } = props;
	const { endpoint } = section;
	const url = `${getApiCDNBaseUrlV2({})}${endpoint}`;
	if (!isBot) {
		const collectionData = await fetch(url)
			.then(res => res.json())
			.then(json => {
				storeLoadedData?.({
					collectionData: json,
					productData: null,
				});
				return json;
			});
		return {
			collectionData,
			productData: null,
		};
	}
	const response = await fetch(url).then(res => res.json());
	const { result } = response;
	const { collectionCards } = result;
	const { items } = collectionCards;
	const productsPromiseList: Promise<any>[] = items.map(
		(item: TCollection) => {
			return fetchProductCardsByCollection({
				lang,
				currencyParam,
				collectionId: String(item.id),
				limit: 4,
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
		collectionData: response,
		productData: productsMap,
	});
	return {
		collectionData: response,
		productData: productsMap,
	};
};
