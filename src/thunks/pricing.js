import { notify } from 'Components/common/notify';

import {
	getApiCurrencyParameter,
	getApiLanguageParameter,
} from 'Utils/fetchUtils';
import fetch from 'Utils/fetchWrapper';
import { error } from 'Utils/logUtils';
import {
	getPriceFetchingStatusForDate,
	getPriceStoreStatus,
} from 'Utils/pricingUtils';
import {
	getCalendarInventories,
	getCurrenciesMap,
	getCurrentCityTimeZone,
	getCurrentCurrency,
	getProductVariants,
	isDigitalExperienceCity as isDigitalExperienceCityfromStateUtils,
} from 'Utils/stateUtils';
import { getApiCDNBaseUrl } from 'Utils/urlUtils';

import {
	receivePricingForRange,
	requestPricingForRange,
} from 'Actions/pricing';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';

import { PRICE_FETCH_STATUS } from 'Constants/constants';

import { fetchSeatingSVG } from './seatingSVG';

export const fetchPricingForRange =
	({
		productId,
		useSeatmapPrices = true,
		lang = 'en',
		req,
		variantId,
		paxSelections,
		fromDate,
		toDate,
		selectedDate,
	}) =>
	(dispatch, getState) => {
		const state = getState();
		const fetchStatus = getPriceFetchingStatusForDate({
			status: getPriceStoreStatus(state),
			date: selectedDate,
			productId,
		});
		if (fetchStatus !== PRICE_FETCH_STATUS.NOT_FETCHED) return;

		dispatch(requestPricingForRange({ productId, fromDate, toDate }));
		const currentCurrencyCode = getCurrentCurrency(getState());
		const currencyParam = getApiCurrencyParameter(currentCurrencyCode);
		const langParam = getApiLanguageParameter(lang);
		const isDigitalExperienceCity = isDigitalExperienceCityfromStateUtils(
			getState(),
		);
		const variants = getProductVariants({ productId, state: getState() });
		const currenciesMap = getCurrenciesMap(getState());
		const { inventoryStructure } = getCalendarInventories(state, productId);

		const inventoryTimeZone = getCurrentCityTimeZone(getState());

		const fromDateParam = fromDate ? `&from-date=${fromDate}` : '';
		const toDateParam = toDate ? `&to-date=${toDate}` : '';
		const variantIdParam = variantId ? `&variantId=${variantId}` : '';
		const paxSelectionsParam = paxSelections
			? `&paxSelections=${JSON.stringify(paxSelections)}`
			: '';
		const url = `${getApiCDNBaseUrl({
			state: getState(),
		})}/api/v7/tour-groups/${productId}/inventories?use-seatmap-prices=${useSeatmapPrices}${langParam}${fromDateParam}${toDateParam}${currencyParam}${variantIdParam}${paxSelectionsParam}`;
		const options = req ? { headers: { cookie: req.headers.cookie } } : {};
		return fetch(url, options)
			.then(response => response.json())
			.then(async pricingJson => {
				dispatch(
					receivePricingForRange({
						productId,
						variantId,
						pricingJSON: pricingJson,
						inventoryTimeZone,
						isDigitalExperience: isDigitalExperienceCity,
						variants,
						currenciesMap,
						inventoryStructure,
					}),
				);
				if (pricingJson.seatingChartUpload) {
					await dispatch(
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
