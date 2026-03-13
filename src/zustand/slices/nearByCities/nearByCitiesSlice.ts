import type { TStateCreator } from 'Zustand/type';

import { nearByCitiesStoreActions } from './actions';
import { nearByCitiesStoreLoaders } from './loaders';
import { nearByCitiesStoreState } from './state';
import type { TNearByCitiesSlice } from './types';

/**
 * Near by cities slice for Zustand store that manages near by cities state and actions.
 * Stores the near by cities by cityCode.
 */
export const nearByCitiesSlice: TStateCreator<TNearByCitiesSlice> = (
	set,
	get,
	store,
) => ({
	...nearByCitiesStoreState(set, get, store),
	...nearByCitiesStoreActions(set, get, store),
	...nearByCitiesStoreLoaders(set, get, store),
});
