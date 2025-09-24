import type { TCity } from 'Zustand/entityTypes/city';
import type { TStoreState } from 'Zustand/type';

import { getCurrentCityCode } from 'Utils/stateUtils';

export const NearbyCitiesDataStoreHelper = {
	storeLoadedData: (data: any, props?: any) => {
		const { cities } = data;
		const { addNearByCities, cityCode } = props ?? {};
		const nearbyCityCodes = cities.filter(
			(city: TCity) => city.discoverable && city.cityCode !== cityCode,
		);
		addNearByCities(cityCode, nearbyCityCodes);
	},
	rStoreLoadedDataPropsSelector: (state: any) => {
		const currentCityCode = getCurrentCityCode(state);
		return {
			cityCode: currentCityCode,
		};
	},
	zStoreLoadedDataPropsSelector: (state: TStoreState) => {
		const { addNearByCities } = state;
		return {
			addNearByCities,
		};
	},
};
