import type { TStateCreator } from 'Zustand/type';

import type { TCityItinerariesState } from './type';

export const cityItinerariesStoreState: TStateCreator<
	TCityItinerariesState
> = () => ({
	itineraries: {},
});
