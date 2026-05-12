import fetch from 'Utils/fetchWrapper';
import { getApiCDNBaseUrlV2 } from 'Utils/urlUtils';

export const fetchLanguageList = async () => {
	const url = `${getApiCDNBaseUrlV2()}/api/v1/language/list`;

	return fetch(url).then(response => response.json());
};
