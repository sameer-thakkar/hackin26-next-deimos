import fetch from 'Utils/fetchWrapper';
import { getApiCDNBaseUrlV2 } from 'Utils/urlUtils';

type TParams = {
	tourGroupId: string;
	options?: RequestInit;
	state?: any;
};

export const fetchTourGroupBasicInfoById = async ({
	tourGroupId,
	options = {},
	state,
}: TParams) => {
	const url = `${getApiCDNBaseUrlV2({
		state,
	})}/api/v2/tour-group/basic-info/get/id/${tourGroupId}`;

	return fetch(url, options).then(response => response.json());
};
