import { getCurrentCityCode } from 'Zustand/slices/cities/utils';
import type { TStoreState } from 'Zustand/type';

export const PersonasDataStoreHelper = {
	storeLoadedData: (data: any, props?: any) => {
		const { personaAffinities } = data;
		const { currentCityCode, addPersonas } = props ?? {};
		addPersonas(currentCityCode, personaAffinities);
	},
	rStoreLoadedDataPropsSelector: () => ({}),
	zStoreLoadedDataPropsSelector: (state: TStoreState) => {
		const { addPersonas } = state;
		const currentCityCode = getCurrentCityCode(state);
		return {
			addPersonas,
			currentCityCode,
		};
	},
};
