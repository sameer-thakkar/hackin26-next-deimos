import UrlUtils from './urlUtils';

class CityUtils {
	static getCityUrl = ({ city, paramLang, withBase = false }) => {
		const cityCode = city.get('cityCode').toLowerCase(); // ideally this should be there in every category model. but this is to support older models. like in search
		const langPrefix = paramLang ? `/${paramLang}` : '';
		return `${
			withBase ? UrlUtils.getBaseUrl() : ''
		}${langPrefix}/cities/${UrlUtils.getWebPathString(cityCode)}`;
	};

	static getDefaultCurrency = city =>
		city.hasIn(['country', 'currency', 'code']) &&
		city.getIn(['country', 'currency', 'code']);

	static getPhoneNumber = city => city.get('phoneNumber');

	static getCityDisplayName = (citiesMap, cityCode) =>
		citiesMap.getIn([cityCode, 'displayName']);
}

export default CityUtils;
