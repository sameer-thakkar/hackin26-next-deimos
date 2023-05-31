import { notify } from 'Components/common/notify';

import {
	getApiCurrencyParameter,
	getApiLanguageParameter,
} from 'Utils/fetchUtils';
import fetch from 'Utils/fetchWrapper';
import { checkIsLivePricingEnabled } from 'Utils/livePricingUtils';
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
	getProduct,
	getProductVariants,
	isDigitalExperienceCity as isDigitalExperienceCityfromStateUtils,
} from 'Utils/stateUtils';
import { getApiBaseUrl, getApiCDNBaseUrl } from 'Utils/urlUtils';

import {
	receivePricingForRange,
	requestPricingForRange,
} from 'Actions/pricing';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';

import { PAGE_TYPE, PRICE_FETCH_STATUS } from 'Constants/constants';

import { fetchSeatingSVG } from './seatingSVG';

export const fetchPricingForRange =
	({
		productId,
		useSeatmapPrices = true,
		lang = 'en',
		req,
		variantId,
		paxSelections,
		fromDate = null,
		toDate = null,
		selectedDate,
		flushExistingInventories = false,
	}: {
		productId: string | number;
		useSeatmapPrices?: boolean;
		lang?: string;
		req?: any;
		variantId?: string | number;
		paxSelections?: any;
		fromDate?: string | null;
		toDate?: string | null;
		selectedDate?: string;
		flushExistingInventories?: boolean;
	}) =>
	(dispatch: any, getState: any) => {
		const state = getState();
		const fetchStatus = getPriceFetchingStatusForDate({
			status: getPriceStoreStatus(state),
			date: selectedDate,
			productId,
		});
		if (
			!flushExistingInventories &&
			fetchStatus !== PRICE_FETCH_STATUS.NOT_FETCHED
		)
			return;

		if (!flushExistingInventories)
			dispatch(requestPricingForRange({ productId, fromDate, toDate }));
		const currentCurrencyCode = getCurrentCurrency(getState());
		const product = getProduct(state, productId);
		const currencyParam = getApiCurrencyParameter(currentCurrencyCode);
		const langParam = getApiLanguageParameter(lang);
		const isDigitalExperienceCity = isDigitalExperienceCityfromStateUtils(
			getState(),
		);
		const variants = getProductVariants({ productId, state: getState() });
		const currenciesMap = getCurrenciesMap(getState());
		const { inventoryStructure } = getCalendarInventories(state, productId);

		const inventoryTimeZone = getCurrentCityTimeZone(getState());
		const { livePricingSupported } = product;
		const isLivePricingEnabled = checkIsLivePricingEnabled(
			PAGE_TYPE.CHECKOUT,
			livePricingSupported,
		);
		const fromDateParam = fromDate ? `&from-date=${fromDate}` : '';
		const toDateParam = toDate ? `&to-date=${toDate}` : '';
		const variantIdParam = variantId ? `&variantId=${variantId}` : '';
		const paxSelectionsParam = paxSelections
			? `&paxSelections=${JSON.stringify(paxSelections)}`
			: '';
		const hostName = isLivePricingEnabled
			? getApiBaseUrl()
			: getApiCDNBaseUrl({
					state: getState(),
			  });

		const url = `${hostName}/api/v7/tour-groups/${productId}/inventories/?use-seatmap-prices=${useSeatmapPrices}${langParam}${fromDateParam}${toDateParam}${currencyParam}${variantIdParam}${paxSelectionsParam}`;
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
						flushExistingInventories,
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
