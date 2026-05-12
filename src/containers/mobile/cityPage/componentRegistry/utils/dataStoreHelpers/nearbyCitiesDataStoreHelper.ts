import type { TCity } from 'Zustand/entityTypes/city';
import { getCurrentCityCode } from 'Zustand/slices/cities/utils';
import type { TStoreState } from 'Zustand/type';

export const NearbyCitiesDataStoreHelper = {
	storeLoadedData: (data: any, props?: any) => {
		const { cities } = data;
		const { addNearByCities, cityCode } = props ?? {};
		const nearbyCityCodes = cities.filter(
			(city: TCity) => city.discoverable && city.cityCode !== cityCode,
		);
		addNearByCities(cityCode, nearbyCityCodes);
	},
	rStoreLoadedDataPropsSelector: () => ({}),
	zStoreLoadedDataPropsSelector: (state: TStoreState) => {
		const { addNearByCities } = state;
		const currentCityCode = getCurrentCityCode(state);
		return {
			addNearByCities,
			cityCode: currentCityCode,
		};
	},
};
