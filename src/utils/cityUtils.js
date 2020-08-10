import { getApiCDNBaseUrl, getBaseUrl, getWebPathString } from './urlUtils';

export const getCity = (citiesMap, cityCode) => citiesMap.get(cityCode);

export const getCityUrl = ({ city, paramLang, withBase = false }) => {
	const cityCode = city.get('cityCode').toLowerCase(); // ideally this should be there in every category model. but this is to support older models. like in search
	const langPrefix = paramLang ? `/${paramLang}` : '';
	return `${
		withBase ? getBaseUrl() : ''
	}${langPrefix}/cities/${getWebPathString(cityCode)}`;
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
