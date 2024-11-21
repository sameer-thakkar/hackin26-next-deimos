import { getApiCDNBaseUrlV2 } from 'app/src/utils/url';

import { notify } from 'Components/common/notify';

import { isServer } from 'Utils/envUtils';
import { error } from 'Utils/logUtils';

import { GLOBAL_CITY_CODE } from 'Constants/constants';

import fetch from '../utils/fetch';

import type { TCity } from './city';

export type TCollection = {
	id: number;
	name: string;
	displayName: string;
	cityCode: string;
	title: string;
	heroImageUrl: string;
	cardImageUrl: string;
	heading: string;
	subtext: string;
	noIndex: boolean;
	supportedLanguages: Array<string>;
	urlSlugs: { [key: string]: string };
	startingPrice: {
		listingPrice: number;
		currency: string;
		tourGroupId: number;
	};
};

type TResponse = {
	pageData: {
		items: Array<TCollection>;
	};
	cities: Array<TCity>;
};

export const fetchCollections = ({
	cityCode = GLOBAL_CITY_CODE,
	limit = 20,
	currencyCode,
	languageCode = 'en',
}: {
	cityCode?: string;
	limit?: number;
	currencyCode: string;
	languageCode?: string;
}): Promise<Array<TCollection> | void> => {
	const cityCodeParam =
		cityCode && cityCode !== GLOBAL_CITY_CODE ? `city=${cityCode}` : '';
	const currencyParam = `&currency=${currencyCode}`;
	const limitParam = `&limit=${limit}`;
	const languageParam = `&language=${languageCode}`;
	const url = `${getApiCDNBaseUrlV2()}/api/v1/collection/top/list?${cityCodeParam}${currencyParam}${languageParam}${limitParam}`;

	// TODO: TTD headers for the request.
	// const options = getBaseRequestOptions(getState());

	return fetch(url)
		.then(response => response.json())
		.then((json: TResponse) => {
			const {
				pageData: { items: collections },
			} = json;
			return collections;
		})
		.catch(err => {
			error(err);
			if (!isServer()) {
				notify.showNetworkError(err);
			}
		});
};
