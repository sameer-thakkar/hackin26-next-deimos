import type { TProduct } from 'Zustand/entityTypes/product';

export type TProductSliceState = {
	products: TProducts;
};

export type TProductSliceActions = {
	setProducts: (products: TProducts) => void;
	addProduct: (product: TProduct) => void;
};

export type TProductSlice = TProductSliceState & TProductSliceActions;

export type TProducts = {
	[id: string]: TProduct;
};
