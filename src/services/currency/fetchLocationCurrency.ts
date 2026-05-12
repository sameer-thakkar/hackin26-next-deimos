import fetch from 'Utils/fetchWrapper';
import { getApiCDNBaseUrlV2 } from 'Utils/urlUtils';

export const fetchLocationCurrency = async ({
	countryCode,
}: {
	countryCode: string;
}) => {
	const url = `${getApiCDNBaseUrlV2()}/api/v1/currency?country=${countryCode}`;

	return fetch(url).then(response => response.json());
};
