import { notify } from 'Components/common/notify';

import {
	getApiCurrencyParameter,
	getApiLanguageParameter,
	getBaseRequestOptions,
} from 'Utils/fetchUtils';
import fetch from 'Utils/fetchWrapper';
import { error } from 'Utils/logUtils';
import PlatformUtils from 'Utils/platformUtils';
import { getCurrentCurrency } from 'Utils/stateUtils';
import { getApiCDNBaseUrl, getApiCDNBaseUrlV2 } from 'Utils/urlUtils';

import {
	receiveSimilarProducts,
	requestSimilarProducts,
} from 'Actions/product';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';

const commonFetchSimilarProducts =
	// @ts-expect-error TS(7031): Binding element 'id' implicitly has an 'any' type.


		({ id, count = 6, useSeatmapPrices = false, lang = 'en', req }) =>
		(dispatch: any, getState: any) => {
			dispatch(requestSimilarProducts({ id }));
			const currencyCode = getCurrentCurrency(getState());
			const currencyParam = getApiCurrencyParameter(
				getState(),
				currencyCode,
			);
			const langParam = getApiLanguageParameter(lang);
			const url = `${getApiCDNBaseUrlV2({
				state: getState(),
			})}/api/v6/tour-groups/${id}/similar-products?itemCounts=${count}${langParam}${currencyParam}&use-seatmap-prices=${useSeatmapPrices}`;
			const requestOptions = req
				? { headers: { cookie: req.headers.cookie } }
				: {};
			const options = getBaseRequestOptions(getState(), requestOptions);

			return fetch(url, options)
				.then(response => response.json())
				.then(json => {
					const items = json.items;
					dispatch(receiveSimilarProducts({ id, items }));
				})
				.catch(err => {
					dispatch(setAPIServerAPIStatus(url, err.status));
					error(err);
					notify.showNetworkError(err);
				});
		};

// @ts-expect-error TS(7031): Binding element 'id' implicitly has an 'any' type.
export const fetchSimilarProducts = ({ id, count, lang, req }) =>
	commonFetchSimilarProducts({
		id,
		count,
		lang,
		useSeatmapPrices: PlatformUtils.isDesktop(),
		req,
	});
