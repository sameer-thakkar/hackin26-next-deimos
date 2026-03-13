import type { TStateCreator } from 'Zustand/type';

import { poiStoreActions } from './actions';
import { poiStoreLoaders } from './loaders';
import { poiStoreState } from './state';
import type { TPoiSlice } from './types';

/**
 * POI slice for Zustand store that manages POI state, actions, and loaders.
 * Uses normalization to store POIs by ID with separate mappings for collections and tour groups.
 */
export const poiSlice: TStateCreator<TPoiSlice> = (set, get, store) => ({
	...poiStoreState(set, get, store),
	...poiStoreActions(set, get, store),
	...poiStoreLoaders(set, get, store),
});
