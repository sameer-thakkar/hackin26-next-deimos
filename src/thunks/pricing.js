import { isServer } from 'Utils/envUtils';
import {
	getCurrentCurrency,
	isDigitalExperienceCity as isDigitalExperienceCityfromStateUtils,
	getCurrentCityTimeZone,
} from 'Utils/stateUtils';
import { fetchSeatingSVG } from './seatingSVG';
import { receivePricing, requestPricing } from 'Actions/pricing';
import { error } from 'Utils/logUtils';
import { getApiCDNBaseUrl } from 'Utils/urlUtils';
import fetch from 'Utils/fetchWrapper';
import { notify } from 'Components/common/notify';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';
import {
	getApiCurrencyParameter,
	getApiLanguageParameter,
} from 'Utils/fetchUtils';
import { DAYS_FOR_LIMITED_INVENTORY_CALL } from 'Constants/constants';

export const fetchPricing = ({
	productId,
	useSeatmapPrices = true,
	lang = 'en',
	req,
	inventoryDateLimit = false,
}) => (dispatch, getState) => {
	dispatch(requestPricing(productId));
	const currentCurrencyCode = getCurrentCurrency(getState());
	const currencyParam = getApiCurrencyParameter(currentCurrencyCode);
	const langParam = getApiLanguageParameter(lang);
	const isDigitalExperienceCity = isDigitalExperienceCityfromStateUtils(
		getState(),
	);
	const inventoryTimeZone = getCurrentCityTimeZone(getState());
	// 8 days so that in the UI "more dates" button shows up after server render
	const daysParam =
		isServer() && inventoryDateLimit
			? `&for-days=${DAYS_FOR_LIMITED_INVENTORY_CALL}`
			: '';
	const discountedFuturesParams = '&include-discounted-futures=true';
	const url = `${getApiCDNBaseUrl({
		state: getState(),
	})}/api/v5/tour-group/inventory/get/${productId}?use-seatmap-prices=${useSeatmapPrices}${langParam}${daysParam}${currencyParam}${discountedFuturesParams}`;
	const options = req ? { headers: { cookie: req.headers.cookie } } : {};
	return fetch(url, options)
		.then(response => response.json())
		.then(pricingJson => {
			dispatch(
				receivePricing(
					productId,
					pricingJson,
					inventoryTimeZone,
					isDigitalExperienceCity,
				),
			);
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
			dispatch(setAPIServerAPIStatus(url, err.status));
			error(err);
			notify.showNetworkError(err);
		});
};
