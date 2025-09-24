import type { TStateCreator } from 'Zustand/type';

import type { TCityItinerariesActions } from './type';

export const cityItinerariesStoreActions: TStateCreator<
	TCityItinerariesActions
> = set => ({
	addItineraries: (
		cityCode: string,
		itineraries: { [days: string]: string },
	) => {
		set(state => {
			if (!state.itineraries[cityCode]) {
				state.itineraries[cityCode] = {};
			}
			const existingItineraries = state.itineraries[cityCode]!;
			Object.keys(itineraries).forEach(days => {
				const itineraryUrl = itineraries[days];
				const existingItinerary = existingItineraries[days];
				if (!existingItinerary) {
					existingItineraries[days] = itineraryUrl;
				}
			});
			return state;
		});
	},
});
