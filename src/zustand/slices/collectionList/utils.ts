import type { TCollection } from 'Zustand/entityTypes/collection';
import { getCollectionsByIds } from 'Zustand/slices/collection/utils';
import type { TStoreState } from 'Zustand/type';

/**
 * Generates a composite store key for nearby destinations
 * @param cityCode - The city code
 * @param subCategoryId - The subcategory ID
 * @returns Composite key in format: cityCode_subCategoryId
 */
export const generateNearbyDestinationsStoreKey = (
	cityCode: string,
	subCategoryId: string,
): string => {
	if (!cityCode || !subCategoryId) {
		throw new Error(
			`generateNearbyDestinationsStoreKey: cityCode and subCategoryId must be non-empty strings (got: "${cityCode}", "${subCategoryId}")`,
		);
	}
	return `${cityCode}_${subCategoryId}`;
};

/**
 * Get collection IDs from a collection list by key and cityCode
 */
export const getCollectionListByKeyAndCity = (
	state: TStoreState,
	key: string,
	cityCode: string,
): string[] => {
	return state.collectionList[key]?.[cityCode] || [];
};

/**
 * Get collection objects from a collection list by key and cityCode
 */
export const getCollectionsByListKeyAndCity = (
	state: TStoreState,
	key: string,
	cityCode: string,
): TCollection[] => {
	const collectionIds = state.collectionList[key]?.[cityCode] || [];
	return getCollectionsByIds(state, collectionIds);
};

/**
 * Check if a collection list exists for a given key and cityCode
 */
export const hasCollectionList = (
	state: TStoreState,
	key: string,
	cityCode: string,
): boolean => {
	const list = state.collectionList[key]?.[cityCode];
	return !!list && list.length > 0;
};

/**
 * Get the count of collections in a list by key and cityCode
 */
export const getCollectionListCount = (
	state: TStoreState,
	key: string,
	cityCode: string,
): number => {
	return state.collectionList[key]?.[cityCode]?.length || 0;
};
