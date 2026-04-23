import type { TProductMeetingPointDetails } from 'Zustand/entityTypes/productMeetingPointDetails';

import fetch from 'Utils/fetchWrapper';
import { addQueryParamsToUrl, getApiCDNBaseUrlV2 } from 'Utils/urlUtils';

export const fetchProductMeetingPointDetailsById = async (
	id: string,
	options: { language: string } = { language: 'EN' },
	apiBaseUrl?: string,
): Promise<{ result: TProductMeetingPointDetails }> => {
	const base = apiBaseUrl ?? getApiCDNBaseUrlV2({});
	const urlBase = `${base}/api/v6/tour-groups/${id}/service-points/`;
	const url = addQueryParamsToUrl(urlBase, {
		language: options.language,
	});

	const response = await fetch(url);
	return response.json();
};
