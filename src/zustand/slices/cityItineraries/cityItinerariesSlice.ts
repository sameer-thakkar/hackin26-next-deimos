import type { TStateCreator } from 'Zustand/type';

import { cityItinerariesStoreActions } from './actions';
import { cityItinerariesStoreState } from './state';
import type { TCityItinerariesSlice } from './type';

/**
 * City itineraries slice for Zustand store that manages city itineraries state and actions.
 * Stores the city itineraries by cityCode.
 */
export const cityItinerariesSlice: TStateCreator<TCityItinerariesSlice> = (
	set,
	get,
	store,
) => ({
	...cityItinerariesStoreState(set, get, store),
	...cityItinerariesStoreActions(set, get, store),
});
