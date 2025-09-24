import type { TStoreState } from 'Zustand/type';

import { getCurrentCityCode } from 'Utils/stateUtils';

export const ItinerariesDataStoreHelper = {
	storeLoadedData: (data: any, props?: any) => {
		const { result } = data;
		const { itineraries } = result;
		const { currentCityCode, addItineraries } = props ?? {};
		addItineraries(currentCityCode, itineraries);
	},
	rStoreLoadedDataPropsSelector: (state: any) => {
		const currentCityCode = getCurrentCityCode(state);
		return {
			currentCityCode,
		};
	},
	zStoreLoadedDataPropsSelector: (state: TStoreState) => {
		const { addItineraries } = state;
		return {
			addItineraries,
		};
	},
};
