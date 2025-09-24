import type { TStateCreator } from 'Zustand/type';

import { citySectionsStoreActions } from './actions';
import { citySectionsStoreLoaders } from './loader';
import { citySectionsStoreState } from './state';
import type { TCitySectionsSlice } from './types';

/**
 * City sections slice for Zustand store that manages city sections state and actions.
 * Stores the city sections by cityCode.
 */
export const citySectionsSlice: TStateCreator<TCitySectionsSlice> = (
	set,
	get,
	store,
) => ({
	...citySectionsStoreState(set, get, store),
	...citySectionsStoreActions(set, get, store),
	...citySectionsStoreLoaders(set, get, store),
});
