import type { TCollection } from 'Zustand/entityTypes/collection';
import type { TStoreState } from 'Zustand/type';

/**
 * Get a collection by its ID
 */
export const getCollectionById = (
	state: TStoreState,
	id: string | number,
): TCollection | undefined => {
	return state.collections?.[Number(id)];
};

/**
 * Get multiple collections by their IDs
 */
export const getCollectionsByIds = (
	state: TStoreState,
	ids: (string | number)[],
): TCollection[] => {
	return ids
		.map(id => state.collections?.[String(id)])
		.filter((collection): collection is TCollection => !!collection);
};

/**
 * Get all collections as an array
 */
export const getAllCollections = (state: TStoreState): TCollection[] => {
	return Object.values(state.collections ?? {});
};

/**
 * Check if a collection exists in state
 */
export const hasCollection = (
	state: TStoreState,
	id: string | number,
): boolean => {
	return !!state.collections?.[String(id)];
};
