import type { TStateCreator } from 'Zustand/type';

import { collectionListStoreActions } from './actions';
import { collectionListStoreState } from './state';
import type { TCollectionListByCitySlice } from './type';

/**
 * Collection list by city slice for Zustand store that manages collection list by city state and actions.
 * Stores the collection list by cityCode.
 */
export const collectionListByCitySlice: TStateCreator<
	TCollectionListByCitySlice
> = (set, get, store) => ({
	...collectionListStoreState(set, get, store),
	...collectionListStoreActions(set, get, store),
});
