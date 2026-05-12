import type { TStateCreator } from 'Zustand/type';

import type { TCitiesSliceState } from './types';

export const citiesStoreState: TStateCreator<TCitiesSliceState> = () => ({
	cities: {},
	currentCityCode: null,
	cityCodes: [],
	discoverableCityCodes: [],
	rankedCityCodes: {},
	totalCitiesCount: 0,
	footerCitiesCount: 0,
	discoverableCitiesCount: 0,
	primaryCityCode: null,
	isFetching: false,
	lastFetchedLanguage: null,
	cityDetailLoaded: {},
});
