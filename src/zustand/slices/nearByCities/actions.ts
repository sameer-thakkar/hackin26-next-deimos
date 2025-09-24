import type { TCity } from 'Zustand/entityTypes/city';
import type { TStateCreator } from 'Zustand/type';

import type { TNearByCitiesSliceActions } from './types';

export const nearByCitiesStoreActions: TStateCreator<
	TNearByCitiesSliceActions
> = set => ({
	addNearByCities: (cityCode: string, cities: TCity[]) =>
		set(state => {
			if (!state.nearByCities[cityCode]) {
				state.nearByCities[cityCode] = [];
			}
			const existingCities = state.nearByCities[cityCode] || [];
			cities.forEach(city => {
				if (!existingCities.includes(city.cityCode)) {
					state.cities[city.cityCode] = city;
					existingCities.push(city.cityCode);
				}
			});
			state.nearByCities[cityCode] = existingCities;
		}),
});
