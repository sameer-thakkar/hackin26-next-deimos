import type { TProduct } from 'Zustand/entityTypes/product';
import type { TStateCreator } from 'Zustand/type';

import type { TProducts, TProductSliceActions } from './type';

export const productStoreActions: TStateCreator<
	TProductSliceActions
> = set => ({
	setProducts: (products: TProducts) => set({ products }),
	addProduct: (product: TProduct) =>
		set(state => {
			state.products[product.id] = product;
		}),
	addProducts: (products: TProduct[]) =>
		set(state => {
			products.forEach(product => {
				state.products[product.id] = product;
			});
		}),
});
