import type { TCity } from 'Zustand/entityTypes/city';

export type TNearByCitiesSliceState = {
	nearByCities: {
		[cityCode: string]: string[];
	};
};

export type TNearByCitiesSliceActions = {
	addNearByCities: (cityCode: string, cities: TCity[]) => void;
};

export type TNearByCitiesSlice = TNearByCitiesSliceState &
	TNearByCitiesSliceActions;
