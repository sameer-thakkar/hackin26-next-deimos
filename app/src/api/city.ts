import { notify } from 'Components/common/notify';

import { isServer } from 'Utils/envUtils';
import { error } from 'Utils/logUtils';

import fetch from '../utils/fetch';
import { getApiCDNBaseUrlV2 } from '../utils/url';

import type { TCurrency } from './currency';

export type TCity = {
	id: number;
	cityCode: string;
	displayName: string;
	name: string;
	imageUrl: string;
	country: {
		code: string;
		displayName: string;
		currency: TCurrency;
	};
	latitude: number;
	longitude: number;
	noIndex: boolean;
	discoverable: boolean;
	urlSlugs: {
		[key: string]: string;
	};
};

export type TCities = Array<TCity>;

export const fetchCities = ({
	isDesktop,
	languageCode,
}: {
	isDesktop: boolean;
	languageCode: string;
}): Promise<TCities> => {
	const platformParam = isDesktop ? 'DESKTOP' : 'WEB';

	const url = `${getApiCDNBaseUrlV2()}/api/v2/city/list/?platform=${platformParam}&language=${languageCode}`;

	return fetch(url)
		.then(response => response.json())
		.then(citiesList => citiesList)
		.catch(err => {
			error(err);
			if (!isServer()) {
				notify.showNetworkError(err);
			}
		});
};
