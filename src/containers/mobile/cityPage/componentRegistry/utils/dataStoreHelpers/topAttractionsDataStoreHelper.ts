import { COLLECTION_STORE_KEYS } from 'Zustand/slices/collectionListByCity';
import type { TStoreState } from 'Zustand/type';

import { getCurrentCityCode } from 'Utils/stateUtils';

export const TopAttractionsDataStoreHelper = {
	storeLoadedData: (data: any, props?: any) => {
		const { collectionData, productData } = data;
		const { result } = collectionData;
		const { collectionCards } = result;
		const { items } = collectionCards;
		const { addProductList, addCollectionListByCity, cityCode } =
			props ?? {};
		addCollectionListByCity(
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
	},
	rStoreLoadedDataPropsSelector: (state: any) => {
		const currentCityCode = getCurrentCityCode(state);
		return {
			cityCode: currentCityCode,
		};
	},
	zStoreLoadedDataPropsSelector: (state: TStoreState) => {
		const { addCollectionListByCity, addProductList } = state;
		return {
			addCollectionListByCity,
			addProductList,
		};
	},
};
