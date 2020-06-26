import EnvUtils from 'Utils/envUtils';
import StateUtils from 'Utils/stateUtils';
import { fetchSeatingSVG } from 'Thunks/seatingSVG';
import { receivePricing, requestPricing } from 'Actions/pricing';
import LogUtils from 'Utils/logUtils';
import { getApiCDNBaseUrl } from 'Utils/urlUtils';
import fetch from 'Utils/fetchWrapper';
import { notify } from 'Components/core/common/notify';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';
import {
	getApiCurrencyParameter,
	getApiLanguageParameter,
} from 'Utils/fetchUtils';

export const fetchPricing = ({
	productId,
	useSeatmapPrices = true,
	lang = 'en',
	req,
	inventoryDateLimit = false,
}) => (dispatch, getState) => {
	dispatch(requestPricing(productId));
	const currentCurrencyCode = StateUtils.getCurrentCurrency(getState());
	const currencyParam = getApiCurrencyParameter(currentCurrencyCode);
	const langParam = getApiLanguageParameter(lang);
	const isDigitalExperience = StateUtils.isDigitalExperienceCity(getState());
	const inventoryTimeZone = StateUtils.getCurrentCityTimeZone(getState());
	const daysParam =
		EnvUtils.isServer() && inventoryDateLimit ? '&for-days=7' : '';
	const discountedFuturesParams = '&include-discounted-futures=true';
	const url = `${getApiCDNBaseUrl({
		state: getState(),
	})}/api/v5/tour-group/inventory/get/${productId}?use-seatmap-prices=${useSeatmapPrices}${langParam}${daysParam}${currencyParam}${discountedFuturesParams}`;
	const options = req ? { headers: { cookie: req.headers.cookie } } : {};
	return fetch(url, options)
		.then((response) => response.json())
		.then((pricingJSON) => {
			dispatch(
				receivePricing(
					productId,
					pricingJSON,
					isDigitalExperience,
					inventoryTimeZone,
				),
			);
			if (pricingJSON.seatingChartUpload) {
				dispatch(
					fetchSeatingSVG({
						id: productId,
						svgUrl: pricingJSON.seatingChartUpload.url,
					}),
				);
			}
		})
		.catch((err) => {
			dispatch(setAPIServerAPIStatus(url, err.status));
			LogUtils.error(err);
			notify.showNetworkError(err);
		});
};
