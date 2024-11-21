import { getApiCDNBaseUrlV2 } from 'app/src/utils/url';

import { notify } from 'Components/common/notify';

import { isServer } from 'Utils/envUtils';
import { error } from 'Utils/logUtils';

import fetch from '../utils/fetch';

export type TLanguage = {
	code: string;
	name: string;
	displayName: string;
};

export type TLanguages = Array<TLanguage>;

export const fetchLanguages = (): Promise<TLanguages> => {
	const url = `${getApiCDNBaseUrlV2()}/api/v1/language/list`;

	return fetch(url)
		.then(response => response.json())
		.then(json => json)
		.catch(err => {
			error(err);
			if (!isServer()) {
				notify.showNetworkError(err);
			}
		});
};
