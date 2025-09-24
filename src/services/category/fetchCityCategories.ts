import fetch from 'Utils/fetchWrapper';
import { getApiCDNBaseUrlV2 } from 'Utils/urlUtils';

export const fetchCityCategories = async (cityCode: string, lang: string) => {
	const url = `${getApiCDNBaseUrlV2(
		{},
	)}/api/v2/category/?city=${cityCode}&language=${lang}`;
	return fetch(url).then(response => response.json());
};
