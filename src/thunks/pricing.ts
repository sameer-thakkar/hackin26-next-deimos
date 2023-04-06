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
		// @ts-expect-error TS(7031): Binding element 'productId' implicitly has an 'any... Remove this comment to see the full error message
		productId,
		useSeatmapPrices = true,
		lang = 'en',
		// @ts-expect-error TS(7031): Binding element 'req' implicitly has an 'any' type... Remove this comment to see the full error message
		req,
		// @ts-expect-error TS(7031): Binding element 'variantId' implicitly has an 'any... Remove this comment to see the full error message
		variantId,
		// @ts-expect-error TS(7031): Binding element 'paxSelections' implicitly has an ... Remove this comment to see the full error message
		paxSelections,
		// @ts-expect-error TS(7031): Binding element 'fromDate' implicitly has an 'any'... Remove this comment to see the full error message
		fromDate,
		// @ts-expect-error TS(7031): Binding element 'toDate' implicitly has an 'any' t... Remove this comment to see the full error message
		toDate,
		// @ts-expect-error TS(7031): Binding element 'selectedDate' implicitly has an '... Remove this comment to see the full error message
		selectedDate,
	}) =>
	(dispatch: any, getState: any) => {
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
