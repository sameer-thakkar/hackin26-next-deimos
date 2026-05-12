import { getCurrentCityCode } from 'Zustand/slices/cities/utils';
import type { TStoreState } from 'Zustand/type';

export const ItinerariesDataStoreHelper = {
	storeLoadedData: (data: any, props?: any) => {
		const { result } = data;
		const { itineraries } = result;
		const { currentCityCode, addItineraries } = props ?? {};
		addItineraries(currentCityCode, itineraries);
	},
	rStoreLoadedDataPropsSelector: () => ({}),
	zStoreLoadedDataPropsSelector: (state: TStoreState) => {
		const { addItineraries } = state;
		const currentCityCode = getCurrentCityCode(state);
		return {
			addItineraries,
			currentCityCode,
		};
	},
};
