import type { TStateCreator } from 'Zustand/type';

import { paginationListMetadataStoreActions } from './actions';
import { paginationListMetadataStoreState } from './state';
import type { TPaginationListMetadataSlice } from './types';

/**
 * Pagination metadata slice for Zustand store.
 * Stores pagination metadata (total, nextUrl, nextOffset) separately from data.
 *
 * Structure:
 * paginationListMetadata: {
 *   productList: {
 *     [key]: { total, nextUrl, nextOffset }
 *   }
 * }
 */
export const paginationListMetadataSlice: TStateCreator<
	TPaginationListMetadataSlice
> = (set, get, store) => ({
	...paginationListMetadataStoreState(set, get, store),
	...paginationListMetadataStoreActions(set, get, store),
});
