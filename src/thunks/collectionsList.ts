import { getCollectionSitemapPageListURLParams } from 'Utils/collectionsUtils';
import {
	getApiLanguageParameter,
	getBaseRequestOptions,
} from 'Utils/fetchUtils';
import fetch from 'Utils/fetchWrapper';
import { error } from 'Utils/logUtils';
import { shouldFetch } from 'Utils/stateUtils';
import { getApiCDNBaseUrlV2 } from 'Utils/urlUtils';

import { decrementAPICount } from 'Actions/apiCount';
import {
	receiveCollectionListByParams,
	requestCollectionListByParams,
} from 'Actions/collections';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';

type TParams = { filter?: string; limit: string; offset: string };
export const fetchCollectionsByParams =
	({ params, lang = 'en' }: { params: TParams; lang?: string }) =>
	(dispatch: any, getState: any) => {
		const { filter, limit, offset } = params;
		const urlParams = getCollectionSitemapPageListURLParams({
			filter,
			limit,
			offset,
		});
		const langParam = getApiLanguageParameter(lang);

		const url = `${getApiCDNBaseUrlV2({
			state: getState(),
		})}/api/v1/collection/visual-sitemap/?${urlParams}${langParam}&fallback-to-english=true`;

		if (!shouldFetch(getState(), url, 120)) return Promise.resolve();

		dispatch(requestCollectionListByParams({ params: urlParams }));
		const options = getBaseRequestOptions(getState());

		return fetch(url, options)
			.then(response => response.json())
			.then(json => {
				dispatch(
					receiveCollectionListByParams({
						params: urlParams,
						response: json,
						receivedAt: Date.now(),
					}),
				);
			})
			.catch(err => {
				dispatch(setAPIServerAPIStatus(url, err.status));
				error(err);
				dispatch(decrementAPICount());
			});
	};
