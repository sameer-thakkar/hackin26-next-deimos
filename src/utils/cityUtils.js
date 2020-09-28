import { getApiCDNBaseUrl, getBaseUrl, getWebPathString } from './urlUtils';

export const getCity = (citiesMap, cityCode) => citiesMap.get(cityCode);

export const getCityUrl = ({ city, paramLang, withBase = false }) => {
	const { urlSlugs } = city;
	const currentLang = paramLang ? paramLang.toUpperCase() : 'EN';
	return urlSlugs.get(currentLang);
};

export const getCityPageHref = ({ city, paramLang, withBase = false }) => {
	const cityCode = city.get('cityCode').toLowerCase();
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
