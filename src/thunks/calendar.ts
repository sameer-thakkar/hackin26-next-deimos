import cookies from 'nookies';

import { notify } from 'Components/common/notify';

import { validateLiveInventoryFromCache } from 'Utils/bookingFlowUtils';
import {
	getApiCurrencyParameter,
	getBaseRequestOptions,
} from 'Utils/fetchUtils';
import fetch from 'Utils/fetchWrapper';
import { checkIsLivePricingEnabled } from 'Utils/livePricingUtils';
import { error } from 'Utils/logUtils';
import {
	getCurrentCurrency,
	getCurrentPage,
	getProduct,
} from 'Utils/stateUtils';
import { getApiBaseUrl, getApiCDNBaseUrl } from 'Utils/urlUtils';
import { computeEffectiveVariantId } from 'Utils/variantUtils';

import {
	receiveCalendarInventories,
	requestCalendarInventories,
} from 'Actions/calendar';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';

import { PAGE_TYPE } from 'Constants/constants';
import { getLinkedTgidConfig, getPartnerTgid } from 'Constants/linkedTgids';

export const fetchCalendarInventories =
	({
		id,
		fromDate = '',
		toDate = '',
		currency,
		req,
		tourId,
		variantId,
		shouldFetchLivePrice,
		shouldFetchLiveInventory,
	}: any) =>
	(dispatch: any, getState: any) => {
		const currentCurrency = getCurrentCurrency(getState()) || currency;
		const currentCurrencyParam = getApiCurrencyParameter(
			getState(),
			currentCurrency,
		);
		const product = getProduct(getState(), id);
		const { livePricingSupported, liveInventoryCheck } = product ?? {};
		const isLivePricingEnabled = checkIsLivePricingEnabled(
			PAGE_TYPE.BOOKING,
			livePricingSupported,
		);

		let forceFetchInventoryFromDB = false;

		if (
			typeof window !== 'undefined' &&
			!shouldFetchLiveInventory &&
			liveInventoryCheck
		) {
			const Cookies = cookies.get();
			forceFetchInventoryFromDB = validateLiveInventoryFromCache(
				Cookies,
				`${id}`,
			);
		}

		const isBookingPage = getCurrentPage(getState()) === PAGE_TYPE.BOOKING;
		const fromDateParam = fromDate ? `&from-date=${fromDate}` : '';
		const toDateParam = toDate ? `&to-date=${toDate}` : '';
		const tourIdParam = tourId ? `&tourId=${tourId}` : '';
		// Prefer explicit variantId; otherwise booking store; otherwise single-variant fallback
		const effectiveVariantId = computeEffectiveVariantId({
			state: getState(),
			productId: id,
			suppliedVariantId: variantId,
		});
		const variantIdParam = effectiveVariantId
			? `&variantId=${effectiveVariantId}`
			: '';
		const livePriceParam =
			isBookingPage && isLivePricingEnabled && shouldFetchLivePrice // shouldFetchLivePrice flag is only on for Fn calls from Next server functions (isServer isn't sufficient since we'd want this to work on CSR)
				? '&livePricingSupported=true'
				: '';
		const hostName =
			isLivePricingEnabled ||
			shouldFetchLiveInventory ||
			forceFetchInventoryFromDB
				? getApiBaseUrl()
				: getApiCDNBaseUrl({
						state: getState(),
				  });

		const url = `${hostName}/api/v8/tour-groups/${id}/calendar/?${fromDateParam}${toDateParam}${currentCurrencyParam}${tourIdParam}${variantIdParam}${livePriceParam}`;

		dispatch(requestCalendarInventories({ id, tourId }));

		const baseOptions = req
			? { headers: { cookie: req.headers.cookie } }
			: {};
		const options = getBaseRequestOptions(getState(), baseOptions);

		return fetch(url, options)
			.then(response => response.json())
			.then(inventoryJson =>
				dispatch(
					receiveCalendarInventories({
						id,
						tourId,
						payload: {
							...inventoryJson,
						},
					}),
				),
			)
			.catch(err => {
				dispatch(setAPIServerAPIStatus(url, err.status));
				error(err);
				notify.showNetworkError(err);
			});
	};

/**
 * Fetch calendar inventories for linked TGIDs.
 * If the TGID is part of a linked pair, fetches calendars for both TGIDs in parallel.
 */
export const fetchLinkedCalendarInventories =
	(params: any) => async (dispatch: any) => {
		const { id } = params;
		const linkedConfig = getLinkedTgidConfig(id);

		// Fetch primary TGID calendar
		const primaryFetch = dispatch(fetchCalendarInventories(params));

		// If linked, also fetch partner TGID calendar in parallel
		if (linkedConfig) {
			const partnerTgid = getPartnerTgid(id);
			if (partnerTgid) {
				const partnerFetch = dispatch(
					fetchCalendarInventories({
						...params,
						id: partnerTgid,
						// Don't pass tourId/variantId as they may not be valid for partner TGID
						tourId: undefined,
						variantId: undefined,
					}),
				);
				await Promise.all([primaryFetch, partnerFetch]);
				return;
			}
		}

		await primaryFetch;
	};
