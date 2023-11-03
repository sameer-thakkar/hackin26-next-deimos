import { getCollectionSitemapPageListURLParams } from 'Utils/collectionsUtils';
import { getApiLanguageParameter } from 'Utils/fetchUtils';
import fetch from 'Utils/fetchWrapper';
import { error } from 'Utils/logUtils';
import { shouldFetch } from 'Utils/stateUtils';
import { getApiCDNBaseUrl } from 'Utils/urlUtils';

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

		const url = `${getApiCDNBaseUrl({
			state: getState(),
		})}/api/v1/collection/visual-sitemap/?${urlParams}${langParam}&fallback-to-english=true`;

		if (!shouldFetch(getState(), url, 120)) return Promise.resolve();

		dispatch(requestCollectionListByParams({ params: urlParams }));

		// eslint-disable-next-line no-console
		console.log('---requestCollectionListByParams', { urlParams });

		return fetch(url)
			.then(response => response.json())
			.then(json => {
				// eslint-disable-next-line no-console
				console.log('---receiveCollectionListByParams', {
					urlParams,
					len: json?.cities?.length,
					total: json?.total,
				});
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
