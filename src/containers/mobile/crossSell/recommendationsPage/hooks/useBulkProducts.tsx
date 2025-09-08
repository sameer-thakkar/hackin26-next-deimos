import { useCallback } from 'react';
import { useDispatch } from 'react-redux';
import { useRouter } from 'next/router';
import { useQuery } from '@tanstack/react-query';
import Cookies from 'nookies';

import { ENDPOINTS } from 'Utils/apiEndpoints';
import {
	createQuery,
	getCurrentCurrencyCode,
	onAPIFetchError,
} from 'Utils/crossSell/baseUtils';
import { fetchBulkProducts, getTourCityCode } from 'Utils/productUtils';
import { QUERY_KEYS } from 'Utils/queryClient';
import { getQueryObjectFromUrl } from 'Utils/urlUtils';

import { fetchPaymentGateway } from 'Thunks/paymentGateway';
import { receiveBulkProducts } from 'Actions/product';

import { useCartState } from './useCartState';

interface IUseBulkProducts {
	tgids: Array<number | string>;
	tourGroupId: string | number;
	enabled?: boolean;
}

export const useBulkProducts = ({
	tgids,
	enabled,
	tourGroupId,
}: IUseBulkProducts) => {
	const dispatch = useDispatch();
	const router = useRouter();
	const { currencyCode: routeFallbackCurrencyCode } = getQueryObjectFromUrl(
		router.asPath,
	) as Record<string, string>;
	const {
		lang,
		userGeoLocation: { userCountryCode },
		currencyCode: stateCurrencyCode,
		state,
	} = useCartState();

	const currencyCode = getCurrentCurrencyCode(
		stateCurrencyCode,
		routeFallbackCurrencyCode,
	);

	const onBulkProductFetchSuccess = useCallback(
		(productsData: any) => {
			dispatch(
				receiveBulkProducts({
					productsJson: productsData,
				}),
			);
			dispatch(
				fetchPaymentGateway({
					ids: tgids,
					lang,
					tourCity: getTourCityCode(productsData[tourGroupId]),
					userCountryCode,
					cookies: Cookies.get(),
				}),
			);
		},
		[dispatch, lang, tgids, tourGroupId, userCountryCode],
	);

	const queryKey = [QUERY_KEYS.BULK_PRODUCT, currencyCode, lang];

	const { refetch, isFetching, isLoading, isError, isSuccess, isRefetching } =
		useQuery(
			createQuery({
				queryKey,
				queryFn: () =>
					fetchBulkProducts({
						tgids,
						currencyCode,
						lang,
						state,
						dispatch,
					}),
				enabled,
				onSuccess: onBulkProductFetchSuccess,
				onError: (error: any) =>
					onAPIFetchError(dispatch, error, ENDPOINTS.BULK_PRODUCT),
			}),
		);

	return {
		isBulkProductsLoading: isLoading,
		isBulkProductsFetching: isFetching || isRefetching,
		isBulkProductsError: isError,
		isBulkProductsSuccess: isSuccess,
		refetchBulkProducts: refetch,
	};
};
