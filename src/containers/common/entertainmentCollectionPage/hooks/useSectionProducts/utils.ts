import type { TSectionMetadata } from 'Services/collections/fetchCollectionSectionsMetadata';
import { generateProductListKey } from 'Zustand/slices/productList/utils';

import { SORT_MODE_KEY } from 'Constants/constants';

/**
 * Generates a unique product list key based on section metadata.
 * Uses collectionId as fallback for special sections (MORE_SHOWS, TOP_SHOWS).
 */
export const getProductListKey = (
	sectionMetadata: TSectionMetadata,
	collectionId: string,
): string => {
	const { entityId, entityType } = sectionMetadata;

	if (!entityType) return '';

	// Special sections (entityId: null, -1, or 0) use collectionId as identifier
	const isSpecialSection =
		entityId === null ||
		entityId === undefined ||
		entityId === -1 ||
		entityId === 0;

	const identifier = isSpecialSection ? collectionId : entityId.toString();

	return generateProductListKey({
		identifier,
		sortType: SORT_MODE_KEY.POPULARITY,
		entityType,
	});
};
