import type { TCity } from 'Zustand/entityTypes/city';

export type TNearByCitiesSliceState = {
	nearByCities: {
		[cityCode: string]: string[];
	};
	nearByCitiesDataLoaded: Record<string, boolean>;
};

export type TNearByCitiesSliceActions = {
	addNearByCities: (cityCode: string, cities: TCity[]) => void;
	setNearByCitiesDataLoaded: (cityCode: string, loaded: boolean) => void;
};

export type TNearByCitiesLoaders = {
	loadNearByCitiesByCity: (params: {
		cityCode: string;
		language?: string;
		limit?: number;
	}) => Promise<void>;
};

export type TNearByCitiesSlice = TNearByCitiesSliceState &
	TNearByCitiesSliceActions &
	TNearByCitiesLoaders;
