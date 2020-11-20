import { write, read } from 'Utils/localStoreUtils';
import { getApiCDNBaseUrl } from './urlUtils';
import { isServer } from 'Utils/envUtils';
import { RECENTLY_VIEWED_CITIES_KEY } from 'Constants/constants';

export const getCity = (citiesMap, cityCode) => citiesMap.get(cityCode);

export const getCityUrl = ({ city, paramLang, withBase = false }) => {
	const urlSlugs = city?.get('urlSlugs');
	const currentLang = paramLang ? paramLang.toUpperCase() : 'EN';
	return urlSlugs?.get(currentLang);
};

export const getCityPageHref = ({ city, paramLang, withBase = false }) => {
	const cityCode = city?.get('cityCode').toLowerCase();
	return `/[lang]/cities/[city]?city=${cityCode}&lang=${paramLang}`;
};

export const getDefaultCurrencyCode = city =>
	city &&
	city.hasIn(['country', 'currency', 'code']) &&
	city.getIn(['country', 'currency', 'code']);

export const getPhoneNumber = city => city.get('phoneNumber');

export const getCityDisplayName = (citiesMap, cityCode) =>
	citiesMap.getIn([cityCode, 'displayName']);

export const getCityImage = (citiesMap, cityCode) =>
	citiesMap.getIn([cityCode, 'imageURL']);

export const getCityCountryName = (citiesMap, cityCode) =>
	citiesMap.getIn([cityCode, 'country', 'displayName']);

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

export const saveCityToLocalStorage = ({ key, value }) => {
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

export const getRecentCitiesFromLocalStore = noOfHits => {
	if (isServer()) return;
	const recentlyViewedCities = read(RECENTLY_VIEWED_CITIES_KEY);
	const recentlyViewedCitiesArray = recentlyViewedCities
		?.split(',')
		.reverse();
	return noOfHits && recentlyViewedCitiesArray
		? recentlyViewedCitiesArray.splice(0, 5)
		: recentlyViewedCitiesArray;
};
