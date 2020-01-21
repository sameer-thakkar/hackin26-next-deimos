/* eslint-disable max-len */
import EnvUtils from 'Utils/envUtils';
import StateUtils from 'Utils/stateUtils';
import { fetchSeatingSVG } from 'Thunks/seatingSVG';
import { receivePricing, requestPricing } from 'Actions/pricing';
import LogUtils from 'Utils/logUtils';
import UrlUtils from 'Utils/urlUtils';
import fetch from 'Utils/fetchWrapper';
import { notify } from 'Utils/notify';

export const fetchPricing = ({
	productId,
	useSeatmapPrices = true,
	lang = 'en',
	req,
	inventoryDateLimit = false,
}) => (dispatch, getState) => {
	dispatch(requestPricing(productId));
	const currencyCode = StateUtils.getCurrentCurrency(getState());
	const langParam = lang ? `&language=${lang}` : '';
	const currencyParam = currencyCode ? `&currency=${currencyCode}` : '';
	const daysParam =
		EnvUtils.isServer() && inventoryDateLimit ? '&for-days=7' : '';
	const url = `${UrlUtils.getApiBaseUrl()}/api/v5/tour-group/inventory/get/${productId}?use-seatmap-prices=${useSeatmapPrices}${langParam}${daysParam}${currencyParam}`;
	const options = req ? { headers: { cookie: req.headers.cookie } } : {};
	return fetch(url, options)
		.then(response => response.json())
		.then(pricingJson => {
			dispatch(receivePricing(productId, pricingJson));
			if (pricingJson.seatingChartUpload) {
				dispatch(
					fetchSeatingSVG({
						id: productId,
						svgUrl: pricingJson.seatingChartUpload.url,
					}),
				);
			}
		})
		.catch(err => {
			LogUtils.error(err);
			notify.showNetworkError(err);
		});
};
