import type { TStateCreator } from 'Zustand/type';

import { personasStoreActions } from './actions';
import { personasStoreState } from './state';
import type { TPersonasSlice } from './types';

/**
 * Personas slice for Zustand store that manages personas state and actions.
 * Stores the personas by cityCode.
 */
export const personasSlice: TStateCreator<TPersonasSlice> = (
	set,
	get,
	store,
) => ({
	...personasStoreState(set, get, store),
	...personasStoreActions(set, get, store),
});
