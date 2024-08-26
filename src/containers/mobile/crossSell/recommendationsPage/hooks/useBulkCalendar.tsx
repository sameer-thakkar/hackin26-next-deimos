import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/router';
import { useQuery } from '@tanstack/react-query';
import cookie from 'nookies';

import { notify } from 'Components/common/notify';

import { ENDPOINTS } from 'Utils/apiEndpoints';
import {
	getFormattedBulkCalendarFetchUrl,
	getTourGroupParamForBulkCalendar,
} from 'Utils/crossSell/baseUtils';
import { MCrossSellRecommendations } from 'Utils/crossSell/types';
import { addDurationToDate, subtractDurationFromDate } from 'Utils/dateUtils';
import { getApiCurrencyParameter } from 'Utils/fetchUtils';
import { error as logError } from 'Utils/logUtils';
import { QUERY_KEYS } from 'Utils/queryClient';
import { getCurrentCityTimeZone, getCurrentCurrency } from 'Utils/stateUtils';
import { getApiCDNBaseUrl, getQueryObjectFromUrl } from 'Utils/urlUtils';

import { receiveCalendarInventories } from 'Actions/calendar';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';

import { COOKIE, TIME } from 'Constants/constants';

type TFetchBulkCalendarInventoryProps = {
	state: any;
	tgids: Array<number | string>;
	fromDate?: string | null;
	toDate?: string | null;
	req?: any;
	currencyCode: string;
};

/**
 * Fetches bulk calendar inventory data from the API based on provided parameters.
 *
 * @param {any} state - The Redux state object.
 * @param {Array<number | string>} tgids - Array of recommendation TGIDs.
 * @param {string} selectedDate - Base selected experience date in 'YYYY-MM-DD' format.
 * @param {string | undefined} fromDate - From date in 'YYYY-MM-DD' format.
 * @param {string | undefined} toDate - To date in 'YYYY-MM-DD' format.
 * @param {any} [req] - Optional request object, typically containing headers.
 * @returns {Promise<any>} - A promise resolving to the bulk calendar inventory data.
 */
export const fetchBulkCalendarInventory = async ({
	state,
	tgids,
	fromDate,
	toDate,
	req,
	currencyCode,
}: TFetchBulkCalendarInventoryProps) => {
	if (!tgids || tgids?.length === 0) return null;

	const currencyParam = getApiCurrencyParameter(state, currencyCode);
	const fromDateParam = fromDate ? `&from-date=${fromDate}` : '';
	const toDateParam = toDate ? `&to-date=${toDate}` : '';
	const tourGroupIdsParam = getTourGroupParamForBulkCalendar(tgids);

	const options = {
		method: 'GET',
		headers: {
			'Content-Type': 'application/json',
			...(req ? { cookie: req?.header?.cookie } : {}),
		},
	};

	const hostName = getApiCDNBaseUrl(state);
	const fetchUrl = getFormattedBulkCalendarFetchUrl({
		hostName,
		tourGroupIdsParam,
		fromDateParam,
		toDateParam,
		currencyParam,
	});

	const calendarInventoryDataJSON = await fetch(fetchUrl, options);
	const bulkCalendarInventoryData = await calendarInventoryDataJSON.json();

	return bulkCalendarInventoryData;
};

/**
 * Checks if the provided recommendations object is valid.
 *
 * @param {MCrossSellRecommendations.IRecommendations | undefined} recommendations - The recommendations object to validate.
 * @returns {boolean} - Returns true if the recommendations object is valid, otherwise false.
 */
export const checkValidRecommendations = (
	recommendations: MCrossSellRecommendations.IRecommendations | undefined,
) => {
	if (!recommendations) return false;

	const { tourGroups = [] } = recommendations;
	if (tourGroups.length === 0) return false;

	const { items } = tourGroups[0];
	return items && items.length > 0;
};

/**
 * Custom React hook for managing bulk calendar data fetching and state.
 *
 * @param {Array<number | string>} tgids - Array of recommendation TGIDs.
 * @param {number} tourGroupId - Tour group ID for the specific calendar data.
 * @param {string} selectedDate - Base selected experience date in 'YYYY-MM-DD' format.
 * @param {boolean | undefined} enabled - Base selected experience date in 'YYYY-MM-DD' format.
 * @returns fetch and error statues
 */
export const useBulkCalendar = ({
	tgids,
	enabled = false,
	fromDate,
	toDate,
}: {
	tgids: Array<number | string>;
	tourGroupId: string | number;
	fromDate?: string | null;
	toDate?: string | null;
	enabled?: boolean;
}) => {
	const dispatch = useDispatch();
	const router = useRouter();
	const { currencyCode } = getQueryObjectFromUrl(router.asPath) as Record<
		string,
		string
	>;
	const { state, stateCurrencyCode } = useSelector(state => ({
		stateCurrencyCode: getCurrentCurrency(state),
		state,
	}));

	const cookies = cookie.get();
	const cookieCurrency = cookies[COOKIE.CURRENT_CURRENCY];
	const currentCurrencyCode =
		stateCurrencyCode || cookieCurrency || currencyCode;

	const onBulkCalendarFetchSuccess = useCallback(
		(bulkCalendarData: any) => {
			if (!bulkCalendarData) return;
			const { data } = bulkCalendarData;
			Object.keys(data ?? {}).forEach(tourGroupId => {
				dispatch(
					receiveCalendarInventories({
						id: tourGroupId,
						payload: {
							...data[tourGroupId],
						},
					}),
				);
			});
		},
		[dispatch],
	);

	const onBulkCalendarFetchError = useCallback(
		(error: any) => {
			dispatch(
				setAPIServerAPIStatus(ENDPOINTS.BULK_CALENDAR, error?.status),
			);
			logError(error);
			notify.showNetworkError(error);
		},
		[dispatch],
	);

	const { isFetching, isLoading, isError, isRefetching, refetch, isSuccess } =
		useQuery(
			[QUERY_KEYS.BULK_CALENDAR, currentCurrencyCode, fromDate, toDate],
			() =>
				fetchBulkCalendarInventory({
					state,
					tgids: tgids,
					currencyCode: currentCurrencyCode,
					fromDate,
					toDate,
				}),
			{
				enabled,
				refetchOnWindowFocus: false,
				staleTime: 0,
				retry: 1,
				cacheTime: 0,
				onSuccess: onBulkCalendarFetchSuccess,
				onError: onBulkCalendarFetchError,
			},
		);

	return {
		isCalendarInventoryLoading: isLoading,
		isCalendarInventoryFetching: isFetching || isRefetching,
		isCalendarInventoryError: isError,
		isCalendarInventorySuccess: isSuccess,
		refetchBulkCalendar: refetch,
	};
};
