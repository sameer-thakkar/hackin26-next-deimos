import type { TCollection } from 'Zustand/entityTypes/collection';
import type { TProduct } from 'Zustand/entityTypes/product';
import { shallow } from 'zustand/shallow';
import { useZStore } from 'Zustand/ZustandProvider';

import { SORT_MODE_KEY } from 'Constants/constants';

/**
 *  \React hook that retrieves products for a list of collections from the Zustand store.
 *
 * This hook maps each collection to its associated products by:
 * 1. Fetching product IDs for each collection using popularity sort mode
 * 2. Resolving product IDs to full product objects
 * 3. Creating a map where collection IDs are keys and product arrays are values
 *
 * @param {TCollection[]} filteredCollections - Array of collection objects to fetch products for
 * @returns {Record<string, TProduct[]>} A map where keys are collection IDs (as strings)
 *                                       and values are arrays of products belonging to that collection.
 *                                       Returns empty object if filteredCollections is null/undefined.
 */
export const useCollectionProducts = (filteredCollections: TCollection[]) => {
	const allCollectionProducts = useZStore(state => {
		if (!filteredCollections) return {};

		const productsMap: Record<string, TProduct[]> = {};

		filteredCollections.forEach(collection => {
			const productIds =
				state.productList[
					`${collection.id}-${SORT_MODE_KEY.POPULARITY}`
				] ?? [];
			const products = productIds.map(id => state.products[id]);
			productsMap[String(collection.id)] = products ? products : [];
		});

		return productsMap;
	}, shallow);

	return allCollectionProducts;
};
