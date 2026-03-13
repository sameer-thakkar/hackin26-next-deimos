import type { TProduct } from 'Zustand/entityTypes/product';
import type { TStoreState } from 'Zustand/type';

/**
 * Get a product by its ID
 */
export const getProductById = (
	state: TStoreState,
	id: string | number,
): TProduct | undefined => {
	return state.products[String(id)];
};

/**
 * Get multiple products by their IDs
 */
export const getProductsByIds = (
	state: TStoreState,
	ids: (string | number)[],
): TProduct[] => {
	return ids
		.map(id => state.products[String(id)])
		.filter((product): product is TProduct => !!product);
};

/**
 * Get all products as an array
 */
export const getAllProducts = (state: TStoreState): TProduct[] => {
	return Object.values(state.products);
};

/**
 * Check if a product exists in state
 */
export const hasProduct = (
	state: TStoreState,
	id: string | number,
): boolean => {
	return !!state.products[String(id)];
};
