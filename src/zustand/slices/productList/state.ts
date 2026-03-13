import type { TStateCreator } from 'Zustand/type';

import type { TProductList, TProductListState } from './types';

export const productListStoreState: TStateCreator<TProductListState> = () => ({
	productList: {} as TProductList,
	productListDataLoaded: {},
});
