import type { TStoreState } from 'Zustand/type';

import { getCurrentCityCode } from 'Utils/stateUtils';

export const PersonasDataStoreHelper = {
	storeLoadedData: (data: any, props?: any) => {
		const { personaAffinities } = data;
		const { currentCityCode, addPersonas } = props ?? {};
		addPersonas(currentCityCode, personaAffinities);
	},
	rStoreLoadedDataPropsSelector: (state: any) => {
		const currentCityCode = getCurrentCityCode(state);
		return {
			currentCityCode,
		};
	},
	zStoreLoadedDataPropsSelector: (state: TStoreState) => {
		const { addPersonas } = state;
		return {
			addPersonas,
		};
	},
};
