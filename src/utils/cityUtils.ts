import { isServer } from 'Utils/envUtils';
import { read, write } from 'Utils/localStorageUtils';
import { replaceNotAlphaNumbericWithHyphen } from 'Utils/stringUtils';

import {
	MEMBERSHIP,
	RECENTLY_VIEWED_CITIES_KEY,
	RECENTLY_VIEWED_ENTITIES,
} from 'Constants/constants';

import { getDecodedUrlSlugs } from './gen';
import { getApiCDNBaseUrl, getApiString } from './urlUtils';

export const getCity = (citiesMap: any, cityCode: any) => citiesMap?.[cityCode];

export const getCityUrl = ({ city, paramLang }: any) => {
	const urlSlugs = getDecodedUrlSlugs(city?.urlSlugs);
	const currentLang: string = paramLang
		? paramLang?.toUpperCase()?.replace(/-/g, '_')
		: 'EN';
	return urlSlugs?.[currentLang];
};

export const getCityPageHref = ({ city, paramLang }: any) => {
	const cityCode = city?.cityCode.toLowerCase();
	const langQueryParam = paramLang ? `&lang=${paramLang}` : '';
	return `${
		paramLang ? `/[lang]` : ''
	}/cities/[city]?city=${cityCode}${langQueryParam}`;
};

export const getDefaultCurrency = (city: any) =>
	city && city?.country?.currency?.code && city?.country?.currency;

export const getPhoneNumber = (city: any) => city?.phoneNumber;

export const getCityDisplayName = (citiesMap: any, cityCode: any) =>
	citiesMap?.[cityCode]?.displayName;

export const getCityImage = (citiesMap: any, cityCode: any) =>
	citiesMap?.[cityCode]?.imageURL;

export const getCityCountryName = (citiesMap: any, cityCode: any) =>
	cityCode ? citiesMap?.[cityCode]?.country?.displayName : null;

export const getCitiesList = () => {
	const url = `${getApiCDNBaseUrl({})}/api/v2/city/list`;

	return fetch(url)
		.then(response => response.json())
		.then(json => {
			return json;
		})
		.catch(err => {
			return err;
		});
};

export const saveEntitiesToLocalStorage = ({ key, value }: any) => {
	if (isServer()) return;
	const recentlyViewedEntities = read(key) ? read(key) : [];
	if (recentlyViewedEntities) {
		const { searchType, cityCode, id } = value;
		const ifEntityAlreadyExists = recentlyViewedEntities.findIndex(
			(entity: any) => {
				const {
					searchType: entityType,
					cityCode: entityCityCode,
					id: entityId,
				} = entity;
				if (searchType === 'city' && searchType === entityType) {
					return cityCode === entityCityCode;
				} else if (
					searchType === 'product' &&
					searchType === entityType
				) {
					return id === entityId;
				} else {
					return id === entityId;
				}
			},
		);
		if (ifEntityAlreadyExists !== -1)
			recentlyViewedEntities.splice(ifEntityAlreadyExists, 1);
		const newRecentlyViewedEntities = [
			value,
			...recentlyViewedEntities,
		].splice(0, 5);
		write(key, newRecentlyViewedEntities);
	} else {
		write(key, [...recentlyViewedEntities, value]);
	}
};

export const getRecentEntitiesFromLocalStore = () => {
	if (isServer()) return;
	return read(RECENTLY_VIEWED_ENTITIES);
};

export const getDetailedCityData = (cityCodes: any, citiesMap: any) => {
	if (!citiesMap) return;
	return cityCodes.map((code: any) => citiesMap?.[code]);
};

export const saveCityToLocalStorage = ({ key, value }: any) => {
	if (isServer()) return;
	const recentlyViewedCities = read(key);
	const recentlyViewedCitiesArray = recentlyViewedCities
		? recentlyViewedCities.split(',')
		: [];
	if (!recentlyViewedCitiesArray.includes(value)) {
		recentlyViewedCitiesArray.push(value);
	}
	write(key, recentlyViewedCitiesArray.toString());
};

export const getRecentCitiesFromLocalStore = (noOfHits: any) => {
	if (isServer()) return;
	const recentlyViewedCities = read(RECENTLY_VIEWED_CITIES_KEY);
	if (!recentlyViewedCities) return;

	const recentlyViewedCitiesArray = recentlyViewedCities
		?.split(',')
		.reverse();
	return noOfHits && recentlyViewedCitiesArray
		? recentlyViewedCitiesArray.splice(0, 5)
		: recentlyViewedCitiesArray;
};

export const getCityUrlHref = ({ lang, cityCode }: any) =>
	`/[lang]/cities/[city]?city=${replaceNotAlphaNumbericWithHyphen(
		cityCode,
	)}&lang=${lang}`;

export const getCityUrlAsPath = ({ lang, urlSlugs }: any) =>
	`${getDecodedUrlSlugs(urlSlugs)?.[getApiString(lang) || 'EN']}`;

export const getGlobalPageUrlHref = ({ lang }: any) =>
	`${lang && lang !== 'en' ? '/[lang]/' : '/'}`;

export const getGlobalPageUrlAsPath = ({ lang }: any) =>
	`${lang && lang !== 'en' ? `/${lang}` : '/'}`;

export const getCitiesUrl = (lang: any) =>
	`${lang && lang !== 'en' ? `/${lang}` : ''}/cities`;

export const getCitiesHref = (lang: any) =>
	`${lang && lang !== 'en' ? `/[lang]` : ''}/cities`;

export const shouldShowMembershipBanner = ({ cityCode, tgid }: any) => {
	const isUaeCity = MEMBERSHIP.TARGET_CITIES.includes(cityCode);
	if (cityCode) {
		return isUaeCity;
	}
	return tgid ? tgid !== MEMBERSHIP.PRODUCT_TGID && isUaeCity : false;
};
