import Cookies from 'nookies';
import type { TCity } from 'Zustand/entityTypes/city';
import type { TStateCreator } from 'Zustand/type';

import { sendVariableToDataLayer } from 'Utils/analytics';
import { saveCityToLocalStorage } from 'Utils/cityUtils';
import { isServer } from 'Utils/envUtils';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { COOKIE, RECENTLY_VIEWED_CITIES_KEY } from 'Constants/constants';

import type { TCitiesSliceActions } from './types';

const normalizeCity = (city: TCity): TCity => ({
	...city,
	imageUrl: city.imageURL,
});

export const citiesStoreActions: TStateCreator<TCitiesSliceActions> = (
	set,
	get,
) => ({
	addCities: (cities: TCity[]) =>
		set(state => {
			cities.forEach(city => {
				const normalizedCity = normalizeCity(city);
				// Don't overwrite city data if full detail is already loaded,
				// as list API returns less complete data (e.g. null description).
				if (!state.cityDetailLoaded[normalizedCity.cityCode]) {
					state.cities[normalizedCity.cityCode] = normalizedCity;
				}
				if (!state.cityCodes.includes(normalizedCity.cityCode)) {
					state.cityCodes.push(normalizedCity.cityCode);
				}
				if (
					normalizedCity.discoverable &&
					!state.discoverableCityCodes.includes(
						normalizedCity.cityCode,
					)
				) {
					state.discoverableCityCodes.push(normalizedCity.cityCode);
				}
				if (
					state.cityDetailLoaded[normalizedCity.cityCode] ===
					undefined
				) {
					state.cityDetailLoaded[normalizedCity.cityCode] = false;
				}
			});
			state.totalCitiesCount = state.cityCodes.length;
			state.discoverableCitiesCount = state.discoverableCityCodes.length;
		}),
	addCity: (city: TCity) =>
		set(state => {
			const normalizedCity = normalizeCity(city);
			state.cities[normalizedCity.cityCode] = normalizedCity;
			if (!state.cityCodes.includes(normalizedCity.cityCode)) {
				state.cityCodes.push(normalizedCity.cityCode);
			}
			if (
				normalizedCity.discoverable &&
				!state.discoverableCityCodes.includes(normalizedCity.cityCode)
			) {
				state.discoverableCityCodes.push(normalizedCity.cityCode);
			}
			if (state.cityDetailLoaded[normalizedCity.cityCode] === undefined) {
				state.cityDetailLoaded[normalizedCity.cityCode] = false;
			}
			state.totalCitiesCount = state.cityCodes.length;
			state.discoverableCitiesCount = state.discoverableCityCodes.length;
		}),
	setCities: (cities: { [cityCode: string]: TCity }) =>
		set(state => {
			const normalizedCities = Object.fromEntries(
				Object.entries(cities).map(([cityCode, city]) => [
					cityCode,
					normalizeCity(city),
				]),
			);
			state.cities = normalizedCities;
			state.cityCodes = Object.keys(normalizedCities);
			state.discoverableCityCodes = state.cityCodes.filter(
				cityCode => normalizedCities[cityCode]?.discoverable,
			);
			state.totalCitiesCount = state.cityCodes.length;
			state.discoverableCitiesCount = state.discoverableCityCodes.length;
		}),
	setCitiesList: (
		cities: TCity[],
		total?: number,
		rankedKey?: string,
		setFooterCitiesCount?: boolean,
	) =>
		set(state => {
			cities.forEach(city => {
				const normalizedCity = normalizeCity(city);
				// Don't overwrite city data if full detail is already loaded,
				// as list API returns less complete data (e.g. null description).
				if (!state.cityDetailLoaded[normalizedCity.cityCode]) {
					state.cities[normalizedCity.cityCode] = normalizedCity;
				}
				if (!state.cityCodes.includes(normalizedCity.cityCode)) {
					state.cityCodes.push(normalizedCity.cityCode);
				}
				if (
					normalizedCity.discoverable &&
					!state.discoverableCityCodes.includes(
						normalizedCity.cityCode,
					)
				) {
					state.discoverableCityCodes.push(normalizedCity.cityCode);
				}
				if (
					state.cityDetailLoaded[normalizedCity.cityCode] ===
					undefined
				) {
					state.cityDetailLoaded[normalizedCity.cityCode] = false;
				}
			});
			if (rankedKey) {
				state.rankedCityCodes[rankedKey] = cities.map(
					city => city.cityCode,
				);
			}

			if (setFooterCitiesCount && total !== undefined) {
				state.footerCitiesCount = total;
			}

			state.totalCitiesCount = state.cityCodes.length;
			state.discoverableCitiesCount = state.discoverableCityCodes.length;
		}),
	changeCity: async ({
		cityCode,
		cityId,
		context = {},
		language,
		loadDetail = true,
	}) => {
		const nextCityCode = cityCode ?? null;
		const cookieOptions = {
			httpOnly: false,
			path: '/',
		};

		if (nextCityCode === null) {
			Cookies.destroy(
				isServer() ? context : null,
				COOKIE.CURRENT_CITY_CODE,
				{
					path: cookieOptions.path,
				},
			);
		} else {
			Cookies.set(
				context,
				COOKIE.CURRENT_CITY_CODE,
				String(nextCityCode),
				{
					httpOnly: cookieOptions.httpOnly,
					path: cookieOptions.path,
				},
			);
		}

		if (!isServer()) {
			if (nextCityCode) {
				saveCityToLocalStorage({
					key: RECENTLY_VIEWED_CITIES_KEY,
					value: nextCityCode,
				});
			}
			sendVariableToDataLayer({
				name: ANALYTICS_PROPERTIES.CITY,
				value: nextCityCode,
			});
		}
		set({ currentCityCode: nextCityCode });

		if (!nextCityCode || !loadDetail) {
			return;
		}

		const state = get();
		const isCityDetailAlreadyLoaded =
			state.cityDetailLoaded?.[nextCityCode];
		const currentCityData = state.cities?.[nextCityCode];
		if (isCityDetailAlreadyLoaded && currentCityData) {
			return;
		}

		await state.loadCityDetail({
			cityCode: nextCityCode,
			cityId,
			language,
		});
	},
	setCurrentCityCode: (cityCode: string | null) =>
		set({ currentCityCode: cityCode }),
	mergeCityFields: (cityCode: string, fields: Partial<TCity>) =>
		set(state => {
			const currentCity = state.cities[cityCode];
			if (!currentCity) {
				return;
			}
			state.cities[cityCode] = {
				...currentCity,
				...fields,
				cityCode,
			};
		}),
	setPrimaryCityCode: (cityCode: string | null) =>
		set({ primaryCityCode: cityCode }),
});
