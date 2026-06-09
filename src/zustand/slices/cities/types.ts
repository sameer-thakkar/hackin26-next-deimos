import type { TCitySortType } from 'Services/city/fetchCitiesByParams';
import type { TCity } from 'Zustand/entityTypes/city';

export type TCitiesSliceState = {
	cities: {
		[cityCode: string]: TCity;
	};
	currentCityCode: string | null;
	cityCodes: string[];
	discoverableCityCodes: string[];
	rankedCityCodes: Record<string, string[]>;
	totalCitiesCount: number;
	footerCitiesCount: number;
	discoverableCitiesCount: number;
	primaryCityCode: string | null;
	isFetching: boolean;
	lastFetchedLanguage: string | null;
	cityDetailLoaded: Record<string, boolean>;
};

export type TCitiesSliceActions = {
	addCities: (cities: TCity[]) => void;
	addCity: (city: TCity) => void;
	setCities: (cities: { [cityCode: string]: TCity }) => void;
	setCitiesList: (
		cities: TCity[],
		total?: number,
		rankedKey?: string,
		setFooterCitiesCount?: boolean,
	) => void;
	changeCity: (params: {
		cityCode: string | null;
		cityId?: number | string | null;
		context?: any;
		language?: string;
		loadDetail?: boolean;
	}) => Promise<void>;
	setCurrentCityCode: (cityCode: string | null) => void;
	mergeCityFields: (cityCode: string, fields: Partial<TCity>) => void;
	setPrimaryCityCode: (cityCode: string | null) => void;
};

export type TCitiesSliceLoaders = {
	loadCitiesByParams: (params: {
		language: string;
		limit?: number;
		offset?: number;
		discoverable?: boolean;
		sortType?: TCitySortType;
	}) => Promise<void>;
	loadCityDetail: (params: {
		cityCode: string;
		cityId?: number | string | null;
		language?: string;
	}) => Promise<void>;
	loadCityDetailById: (params: {
		cityId: number | string;
		language?: string;
	}) => Promise<TCity | undefined>;
};

export type TCitiesSlice = TCitiesSliceState &
	TCitiesSliceActions &
	TCitiesSliceLoaders;
