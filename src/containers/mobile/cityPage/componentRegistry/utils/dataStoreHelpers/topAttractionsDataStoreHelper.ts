import { getCurrentCityCode } from 'Zustand/slices/cities/utils';
import { COLLECTION_STORE_KEYS } from 'Zustand/slices/collectionList';
import type { TStoreState } from 'Zustand/type';

import { getProductListParamKey } from 'Containers/mobile/cityPage/utils';

import { mapOldToNewProductCardList } from 'Utils/converters/productCard';
import { getApiLanguageParameterValue } from 'Utils/fetchUtils';
import { getCurrentLanguageCode } from 'Utils/stateUtils';

import { ENTITY_TYPE } from 'Constants/analytics';
import { SORT_MODE_KEY } from 'Constants/constants';

export const TopAttractionsDataStoreHelper = {
	storeLoadedData: (data: any, props?: any) => {
		const { collectionData, productData, topAttractionsData } = data;
		const { result } = collectionData;
		const { collectionCards } = result;
		const { items } = collectionCards;
		const { addProductList, addCollectionList, cityCode, lang } =
			props ?? {};
		addCollectionList(
			COLLECTION_STORE_KEYS.CITY_TOP_COLLECTIONS,
			cityCode,
			items,
		);
		if (productData) {
			Object.entries(productData).forEach(
				([key, products]: [string, any]) => {
					const { result: productResult } = products;
					const { productCards } = productResult;
					const { items: productList } = productCards;
					addProductList(key, productList);
				},
			);
		}
		if (topAttractionsData) {
			const { pageData } = topAttractionsData;
			const { items } = pageData;
			const key = getProductListParamKey({
				entityType: ENTITY_TYPE.CITY,
				entityId: cityCode,
				sortType: SORT_MODE_KEY.RECOMMENDED,
				filterType: '',
			});
			const mappedProducts = items.map((item: any) =>
				mapOldToNewProductCardList(item, lang),
			);
			addProductList(key, mappedProducts);
		}
	},
	rStoreLoadedDataPropsSelector: (state: any) => {
		const lang = getCurrentLanguageCode(state);
		const apiLang = getApiLanguageParameterValue(lang, true);
		return {
			lang: apiLang,
		};
	},
	zStoreLoadedDataPropsSelector: (state: TStoreState) => {
		const { addCollectionList, addProductList } = state;
		const cityCode = getCurrentCityCode(state);
		return {
			addCollectionList,
			addProductList,
			cityCode,
		};
	},
};
