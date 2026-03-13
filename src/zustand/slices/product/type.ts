import type { TProduct } from 'Zustand/entityTypes/product';

export type TProductSliceState = {
	products: TProducts;
};

export type TProductSliceActions = {
	setProducts: (products: TProducts) => void;
	addProduct: (product: TProduct) => void;
	addProducts: (products: TProduct[]) => void;
};

export type TProductSliceLoaders = {
	loadProductById: (params: {
		tourGroupId: string;
		language?: string;
		currency?: string;
	}) => Promise<void>;
};

export type TProductSlice = TProductSliceState &
	TProductSliceActions &
	TProductSliceLoaders;

export type TProducts = {
	[id: string]: TProduct;
};
