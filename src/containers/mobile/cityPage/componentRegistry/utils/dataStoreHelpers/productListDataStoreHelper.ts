import type { TStoreState } from 'Zustand/type';

import { getProductListParamKey } from 'Containers/mobile/cityPage/utils';

export const ProductListDataStoreHelper = {
	storeLoadedData: (data: any, props?: any) => {
		const { result } = data;
		const { productCards, entityType, entityId, sortType, filterType } =
			result;
		const { items } = productCards;
		const { addProductList } = props ?? {};
		addProductList(
			getProductListParamKey({
				entityType,
				entityId,
				sortType,
				filterType,
			}),
			items,
		);
	},
	zStoreLoadedDataPropsSelector: (state: TStoreState) => {
		const { addProductList } = state;
		return {
			addProductList,
		};
	},
};
