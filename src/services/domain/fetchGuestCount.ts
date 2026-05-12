import fetch from 'Utils/fetchWrapper';
import { getApiCDNBaseUrlV2 } from 'Utils/urlUtils';

export const fetchGuestCountData = async () => {
	const url = `${getApiCDNBaseUrlV2()}/api/v1/guest-count/`;

	return fetch(url).then(response => response.json());
};
