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
				state.cities[city.cityCode] = city;
				if (!existingCities.includes(city.cityCode)) {
					existingCities.push(city.cityCode);
				}
			});
			state.nearByCities[cityCode] = existingCities;
		}),
	setNearByCitiesDataLoaded: (cityCode: string, loaded: boolean) =>
		set(state => {
			state.nearByCitiesDataLoaded[cityCode] = loaded;
		}),
});
