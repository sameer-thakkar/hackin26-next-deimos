import type { TCity } from 'Zustand/entityTypes/city';

export type TCitiesSliceState = {
	cities: {
		[cityCode: string]: TCity;
	};
};

export type TCitiesSliceActions = {
	addCities: (cities: TCity[]) => void;
	addCity: (city: TCity) => void;
	setCities: (cities: { [id: string]: TCity }) => void;
};

export type TCitiesSlice = TCitiesSliceState & TCitiesSliceActions;
