import type { TProduct } from 'Zustand/entityTypes/product';
import type { TStateCreator } from 'Zustand/type';

import type { TProductList, TProductListActions } from './types';

export const productListStoreActions: TStateCreator<
	TProductListActions
> = set => ({
	setProductList: (productList: TProductList) => set({ productList }),
	addProductList: (key: string, products: TProduct[]) => {
		set(state => {
			if (!state.productList[key]) {
				state.productList[key] = [];
			}
			const existingProductIds = state.productList[key]!;
			products.forEach(product => {
				if (!existingProductIds.includes(String(product.id))) {
					state.products[product.id] = product;
					existingProductIds.push(String(product.id));
				}
			});
			state.productList[key] = existingProductIds;
		});
	},
	setProductListDataLoaded: (key: string, loaded: boolean) =>
		set(state => {
			state.productListDataLoaded[key] = loaded;
		}),
});
