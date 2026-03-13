import { fetchNearbyCitiesByCity } from 'Services/city/fetchNearbyCitiesByCity';
import type { TCity } from 'Zustand/entityTypes/city';
import type { TStateCreator } from 'Zustand/type';

import type { TNearByCitiesLoaders } from './types';

export const nearByCitiesStoreLoaders: TStateCreator<TNearByCitiesLoaders> = (
	_,
	get,
) => ({
	loadNearByCitiesByCity: async ({ cityCode, language, limit }) => {
		const { setNearByCitiesDataLoaded, addNearByCities } = get();
		try {
			const data = await fetchNearbyCitiesByCity({
				cityCode,
				language,
				limit,
			});

			const { cities } = data;

			// Filter discoverable cities and exclude the current city
			const filteredCities = cities.filter(
				(city: TCity) =>
					city.discoverable && city.cityCode !== cityCode,
			);

			addNearByCities(cityCode, filteredCities);
			setNearByCitiesDataLoaded(cityCode, true);
		} catch (err) {
			setNearByCitiesDataLoaded(cityCode, true);
			throw err;
		}
	},
});
