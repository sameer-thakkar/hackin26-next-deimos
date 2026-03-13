import type { TSectionMetadata } from 'Services/collections/fetchCollectionSectionsMetadata';
import type { TProduct } from 'Zustand/entityTypes/product';
import type { TStoreState } from 'Zustand/type';

import { SORT_MODE_KEY } from 'Constants/constants';

import { getProductsByIds } from '../product/utils';

export type TGenerateProductListKeyParams = {
	identifier: string;
	sortType?: string;
	secondaryCityCode?: string;
	entityType?: string;
};

/**
 * Generate product list key for Zustand store
 * @param params.identifier Collection ID, Category ID, Subcategory ID, or Entity ID
 * @param params.sortType Sort type (default: POPULARITY)
 * @param params.secondaryCityCode Optional secondary city code for day trip collections
 * @param params.entityType Optional entity type for section-based keys (CATEGORY, SUBCATEGORY, COLLECTION, MORE_SHOWS)
 * @returns Product list key
 *
 * Examples:
 *   generateProductListKey({ identifier: '167', sortType: 'POPULARITY' })
 *     -> "167-POPULARITY"
 *   generateProductListKey({ identifier: '1036', entityType: 'SUBCATEGORY' })
 *     -> "SUBCATEGORY-1036-POPULARITY"
 *   generateProductListKey({ identifier: '167', sortType: 'POPULARITY', secondaryCityCode: 'NYC' })
 *     -> "167-POPULARITY-NYC"
 */
export const generateProductListKey = ({
	identifier,
	sortType = SORT_MODE_KEY.POPULARITY,
	secondaryCityCode,
	entityType,
}: TGenerateProductListKeyParams): string => {
	// For section-based keys, include entityType to prevent collisions
	// Examples: "SUBCATEGORY-1036-POPULARITY", "COLLECTION-167-POPULARITY"
	const baseKey = entityType
		? `${entityType}-${identifier}-${sortType}`
		: `${identifier}-${sortType}`;

	return secondaryCityCode ? `${baseKey}-${secondaryCityCode}` : baseKey;
};

/**
 * Get product IDs from a product list by key
 */
export const getProductListByKey = (
	state: TStoreState,
	key: string,
): string[] => {
	return state.productList[key] || [];
};

/**
 * Get product objects from a product list by key
 */
export const getProductsByListKey = (
	state: TStoreState,
	key: string,
): TProduct[] => {
	const productIds = state.productList[key] || [];
	return getProductsByIds(state, productIds);
};

/**
 * Check if a product list exists for a given key
 */
export const hasProductList = (state: TStoreState, key: string): boolean => {
	return !!state.productList[key] && state.productList[key].length > 0;
};

/**
 * Get the count of products in a list by key
 */
export const getProductListCount = (
	state: TStoreState,
	key: string,
): number => {
	return state.productList[key]?.length || 0;
};

/**
 * Get pagination metadata for a product list by key
 */
export const getProductListPaginationMetadata = (
	state: TStoreState,
	key: string,
) => {
	return state.paginationListMetadata.productList[key];
};

/**
 * Generate a product list key from section metadata.
 * Uses collectionId as fallback for special sections (MORE_SHOWS, TOP_SHOWS).
 *
 * @param sectionMetadata Section metadata from API
 * @param collectionId Collection ID to use for special sections
 * @returns Product list key string
 *
 * @example
 * // Regular section (SUBCATEGORY with entityId: 1036)
 * getProductListKeyFromSectionMetadata(metadata, '167') -> "SUBCATEGORY-1036-POPULARITY"
 *
 * // Special section (MORE_SHOWS with entityId: -1)
 * getProductListKeyFromSectionMetadata(metadata, '167') -> "MORE_SHOWS-167-POPULARITY"
 */
export const getProductListKeyFromSectionMetadata = (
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
