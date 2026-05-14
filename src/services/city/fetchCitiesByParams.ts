import type { TCity } from 'Zustand/entityTypes/city';

import fetch from 'Utils/fetchWrapper';
import PlatformUtils from 'Utils/platformUtils';
import { addQueryParamsToUrl, getApiCDNBaseUrlV2 } from 'Utils/urlUtils';

export const CITY_SORT_TYPE = {
	TOP: 'TOP',
	FOOTER_CITIES: 'FOOTER_CITIES',
} as const;

export type TCitySortType =
	(typeof CITY_SORT_TYPE)[keyof typeof CITY_SORT_TYPE];

type TCityListItem = Pick<TCity, 'discoverable'> & {
	discoverable?: boolean;
};

type TFetchCitiesByParamsArgs = {
	filter?: string;
	discoverable?: boolean;
	language?: string;
	limit?: number;
	offset?: number;
	sortType?: TCitySortType;
	platform?: 'DESKTOP' | 'WEB';
	options?: RequestInit;
};

type TCitiesByParamsResponse<TCityItem> = {
	cities?: TCityItem[];
	discoverableCities?: TCityItem[];
	nonDiscoverableCities?: TCityItem[];
	total?: number;
};

type TV3CitiesResponse<TCityItem> = {
	result?: {
		cities?: {
			items?: TCityItem[];
			nextOffset?: number | null;
			total?: number;
		};
	};
};

export const fetchCitiesByParams = async <
	TCityItem extends TCityListItem = TCity,
>({
	filter,
	discoverable,
	language,
	limit = 100,
	offset = 0,
	sortType,
	platform,
	options = {},
}: TFetchCitiesByParamsArgs): Promise<TCitiesByParamsResponse<TCityItem>> => {
	const urlBase = `${getApiCDNBaseUrlV2()}/api/v3/cities/`;
	const url = addQueryParamsToUrl(urlBase, {
		limit: String(limit),
		offset: String(offset),
		...(filter ? { continent: filter } : {}),
		...(typeof discoverable === 'boolean'
			? { discoverable: String(discoverable) }
			: {}),
		...(language ? { language } : {}),
		...(sortType ? { 'sort-type': sortType } : {}),
		platform: platform || (PlatformUtils.isDesktop() ? 'DESKTOP' : 'WEB'),
	});

	const response = await fetch(url, options);
	const data = (await response.json()) as TV3CitiesResponse<TCityItem>;
	const cities = data?.result?.cities?.items ?? [];

	return {
		cities,
		discoverableCities: cities.filter(city => city?.discoverable),
		nonDiscoverableCities: cities.filter(city => !city?.discoverable),
		total: data?.result?.cities?.total ?? 0,
	};
};
