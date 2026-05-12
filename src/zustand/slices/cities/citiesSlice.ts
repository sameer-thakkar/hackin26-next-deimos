import type { TStateCreator } from 'Zustand/type';

import { citiesStoreActions } from './actions';
import { citiesStoreLoaders } from './loaders';
import { citiesStoreState } from './state';
import type { TCitiesSlice } from './types';

/**
 * Cities slice for Zustand store that manages cities state and actions.
 * Stores the city list by cityCode.
 */
export const citiesSlice: TStateCreator<TCitiesSlice> = (set, get, store) => ({
	...citiesStoreState(set, get, store),
	...citiesStoreActions(set, get, store),
	...citiesStoreLoaders(set, get, store),
});
