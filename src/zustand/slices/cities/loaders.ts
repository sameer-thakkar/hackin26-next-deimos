import {
	CITY_SORT_TYPE,
	fetchCitiesByParams,
} from 'Services/city/fetchCitiesByParams';
import { fetchCityByCode } from 'Services/city/fetchCityByCode';
import { fetchCityById } from 'Services/city/fetchCityById';
import type { TCity } from 'Zustand/entityTypes/city';
import type { TStateCreator } from 'Zustand/type';

import { error } from 'Utils/logUtils';

import { DEFAULT_LANG, TOP_DESTINATIONS_COUNT } from 'Constants/constants';

import type { TCitiesSliceLoaders } from './types';

export const citiesStoreLoaders: TStateCreator<TCitiesSliceLoaders> = (
	set,
	get,
) => {
	const pendingCityDetailLoads = new Map<string, Promise<void>>();
	const getCityDetailLoadKey = (cityCode: string, language?: string) =>
		`${cityCode}:${language?.toLowerCase() ?? ''}`;

	return {
		loadCitiesByParams: async ({
			language,
			limit = TOP_DESTINATIONS_COUNT,
			offset = 0,
			discoverable = true,
			sortType,
		}) => {
			const resolvedLanguage = language || DEFAULT_LANG;
			set({ isFetching: true });
			try {
				const { cities = [], total } = await fetchCitiesByParams<TCity>(
					{
						language: resolvedLanguage,
						limit,
						offset,
						discoverable,
						sortType,
					},
				);
				const { setCitiesList } = get();

				set({ lastFetchedLanguage: resolvedLanguage });
				const isFooterSort = sortType === CITY_SORT_TYPE.FOOTER_CITIES;
				setCitiesList(
					cities,
					isFooterSort ? total : undefined,
					sortType,
					isFooterSort,
				);
			} catch (err) {
				error(err);
			} finally {
				set({ isFetching: false });
			}
		},
		loadCityDetail: async ({ cityCode, cityId, language }) => {
			const resolvedLanguage = language || DEFAULT_LANG;
			const cityDetailLoadKey = getCityDetailLoadKey(
				cityCode,
				resolvedLanguage,
			);
			const state = get();
			if (
				state.cityDetailLoaded?.[cityCode] &&
				state.cities?.[cityCode]
			) {
				return;
			}

			const pendingCityDetailLoad =
				pendingCityDetailLoads.get(cityDetailLoadKey);
			if (pendingCityDetailLoad) {
				await pendingCityDetailLoad;
				return;
			}

			const cityDetailLoad = (async () => {
				try {
					const { mergeCityFields, addCity, cities } = get();
					const response = await fetchCityByCode({
						cityCode,
						...(cityId ? { cityId } : {}),
						lang: resolvedLanguage,
					});
					const city = response?.result?.city;

					if (!city?.cityCode) {
						return;
					}

					if (cities[cityCode]) {
						mergeCityFields(cityCode, city);
						return;
					}

					addCity(city);
				} catch (err) {
					error(err);
				} finally {
					set(state => {
						state.cityDetailLoaded[cityCode] = true;
					});
				}
			})();

			pendingCityDetailLoads.set(cityDetailLoadKey, cityDetailLoad);

			try {
				await cityDetailLoad;
			} finally {
				pendingCityDetailLoads.delete(cityDetailLoadKey);
			}
		},
		loadCityDetailById: async ({ cityId, language }) => {
			let cityCode: string | undefined;
			try {
				const { mergeCityFields, addCity, cities } = get();
				const city = await fetchCityById({
					cityId,
					language: language || DEFAULT_LANG,
				});

				if (!city?.cityCode) {
					return undefined;
				}

				cityCode = city.cityCode;

				if (cities[cityCode]) {
					mergeCityFields(cityCode, city);
					return city;
				}

				addCity(city);
				return city;
			} catch (err) {
				error(err);
				return undefined;
			} finally {
				if (cityCode) {
					set(state => {
						state.cityDetailLoaded[cityCode!] = true;
					});
				}
			}
		},
	};
};
