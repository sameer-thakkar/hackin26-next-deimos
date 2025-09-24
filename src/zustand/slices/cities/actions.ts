import type { TCity } from 'Zustand/entityTypes/city';
import type { TStateCreator } from 'Zustand/type';

import type { TCitiesSliceActions } from './types';

export const citiesStoreActions: TStateCreator<TCitiesSliceActions> = set => ({
	addCities: (cities: TCity[]) =>
		set(state => {
			cities.forEach(city => {
				state.cities[city.id] = city;
			});
		}),
	addCity: (city: TCity) =>
		set(state => {
			state.cities[city.id] = city;
		}),
	setCities: (cities: { [id: string]: TCity }) => set({ cities }),
});
