import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/router';
import { useQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';

import { ENDPOINTS } from 'Utils/apiEndpoints';
import {
	createQuery,
	getCurrentCurrencyCode,
	onAPIFetchError,
} from 'Utils/crossSell/baseUtils';
import {
	getApiCurrencyParameter,
	getApiLanguageParameter,
} from 'Utils/fetchUtils';
import fetchWrapper from 'Utils/fetchWrapper';
import { QUERY_KEYS } from 'Utils/queryClient';
import {
	getCurrentCurrency,
	getProductVariants,
	getSelectedVariantId,
} from 'Utils/stateUtils';
import { getApiCDNBaseUrl, getQueryObjectFromUrl } from 'Utils/urlUtils';

import { receiveBulkPricing } from 'Actions/pricing';

import { useCartState } from './useCartState';

interface IUseBulkInventories {
	tgids: Array<number | string>;
	fromDate: string | null;
	toDate: string | null;
	enabled?: boolean;
}

export const fetchBulkInventories = async ({
	tgids,
	fromDate,
	toDate,
	lang,
	currencyCode,
	state,
}: {
	tgids: (number | string)[];
	fromDate: string | null;
	toDate: string | null;
	lang: string;
	currencyCode: string;
	state: any;
}) => {
	const hostName = getApiCDNBaseUrl({ state });

	const formattedToDate = dayjs(toDate).add(1, 'day').format('YYYY-MM-DD');
	const toDateParam = `&to-date=${formattedToDate}`;

	const tgidsParam = `&tour-group-ids=${tgids?.sort()?.join(',')}`;
	const langParam = getApiLanguageParameter(lang, true);
	const currencyParam = getApiCurrencyParameter(state, currencyCode);

	const url = `${hostName}${ENDPOINTS.BULK_INVENTORY}?from-date=${fromDate}${toDateParam}${tgidsParam}${langParam}${currencyParam}`;

	const response = await fetchWrapper(url);
	const pricingData = response.json();
	return pricingData;
};

export const useBulkInventories = ({
	tgids,
	enabled,
	fromDate,
	toDate,
}: IUseBulkInventories) => {
	const dispatch = useDispatch();
	const router = useRouter();
	const { currencyCode: routeFallbackCurrencyCode } = getQueryObjectFromUrl(
		router.asPath,
	) as Record<string, string>;
	const { state, stateCurrencyCode } = useSelector(state => ({
		stateCurrencyCode: getCurrentCurrency(state),
		state,
	}));
	const currencyCode = getCurrentCurrencyCode(
		stateCurrencyCode,
		routeFallbackCurrencyCode,
	);
	const { lang, inventoryTimeZone, currenciesMap } = useCartState();

	const onBulkInventoryFetchSuccess = useCallback(
		(inventoriesData: Record<string, any>) => {
			if (!inventoriesData) return;

			const pricingData = Object.entries(inventoriesData).map(
				([productId, pricingJSON]) => {
					const variants = getProductVariants({
						productId,
						state: state,
					});
					const variantId = getSelectedVariantId(state, productId);

					return {
						productId,
						pricingJSON,
						inventoryTimeZone,
						variants,
						currenciesMap,
						variantId,
					};
				},
			);

			dispatch(receiveBulkPricing({ pricingData }));
		},
		[currenciesMap, dispatch, inventoryTimeZone, state],
	);

	const queryKey = [QUERY_KEYS.BULK_INVENTORIES, currencyCode, lang];

	const { refetch, isFetching, isLoading, isError, isSuccess, isRefetching } =
		useQuery(
			createQuery({
				queryKey,
				queryFn: () =>
					fetchBulkInventories({
						tgids,
						fromDate,
						toDate,
						lang,
						currencyCode,
						state,
					}),
				enabled,
				onSuccess: onBulkInventoryFetchSuccess,
				onError: (error: any) =>
					onAPIFetchError(dispatch, error, ENDPOINTS.BULK_INVENTORY),
			}),
		);

	return {
		isBulkInventoryLoading: isLoading,
		isBulkInventoryFetching: isFetching || isRefetching,
		isBulkInventoryError: isError,
		isBulkInventorySuccess: isSuccess,
		refetchBulkInventories: refetch,
	};
};
