import StateUtils from 'Utils/stateUtils';
import {
	receiveSimilarProducts,
	requestSimilarProducts,
} from 'Actions/product';
import fetch from 'Utils/fetchWrapper';
import LogUtils from 'Utils/logUtils';
import { getApiCDNBaseUrl } from 'Utils/urlUtils';
import { notify } from 'Components/core/common/notify';
import PlatformUtils from 'Utils/platformUtils';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';
import {
	getApiCurrencyParameter,
	getApiLanguageParameter,
} from 'Utils/fetchUtils';

const commonFetchSimilarProducts = ({
	id,
	count = 6,
	useSeatmapPrices = false,
	lang = 'en',
	req,
}) => (dispatch, getState) => {
	dispatch(requestSimilarProducts({ id }));
	const currencyCode = StateUtils.getCurrentCurrency(getState());
	const currencyParam = getApiCurrencyParameter(currencyCode);
	const langParam = getApiLanguageParameter(lang);
	const url = `${getApiCDNBaseUrl({
		state: getState(),
	})}/api/v5/tour-group/similar-products/get/${id}?itemCounts=${count}${langParam}${currencyParam}&use-seatmap-prices=${useSeatmapPrices}`;
	const options = req ? { headers: { cookie: req.headers.cookie } } : {};

	return fetch(url, options)
		.then(response => response.json())
		.then(json => {
			const items = json.items;
			dispatch(receiveSimilarProducts({ id, items }));
		})
		.catch(err => {
			dispatch(setAPIServerAPIStatus(url, err.status));
			LogUtils.error(err);
			notify.showNetworkError(err);
		});
};

export const fetchSimilarProducts = PlatformUtils.isDesktop()
	? ({ id, count, lang, req }) =>
			commonFetchSimilarProducts({
				id,
				count,
				lang,
				useSeatmapPrices: true,
				req,
			})
	: ({ id, count, lang, req }) =>
			commonFetchSimilarProducts({
				id,
				count,
				lang,
				useSeatmapPrices: false,
				req,
			});
