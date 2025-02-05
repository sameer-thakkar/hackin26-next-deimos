import { useCallback } from 'react';
import { useDispatch } from 'react-redux';
import { useRouter } from 'next/router';
import { useQuery } from '@tanstack/react-query';
import type { Pricing } from 'src/types/pricing';

import {
	createQuery,
	getCurrentCurrencyCode,
	onAPIFetchError,
} from 'Utils/crossSell/baseUtils';
import { QUERY_KEYS } from 'Utils/queryClient';
import { getQueryObjectFromUrl } from 'Utils/urlUtils';

import { fetchBulkUserFields } from 'Thunks/pricing';
import { setBulkBookingUserFields } from 'Actions/booking';
import { receiveBulkUserFields } from 'Actions/pricing';

import { useCartState } from './useCartState';

interface IUseBulkUserFields {
	tgids: Array<number | string>;
	enabled?: boolean;
}

export const useBulkUserFields = ({ tgids, enabled }: IUseBulkUserFields) => {
	const dispatch = useDispatch();
	const router = useRouter();
	const { currencyCode: routeFallbackCurrencyCode } = getQueryObjectFromUrl(
		router.asPath,
	) as Record<string, string>;
	const {
		lang,
		currencyCode: stateCurrencyCode,
		state,
		pricingStore,
	} = useCartState();

	const currencyCode = getCurrentCurrencyCode(
		stateCurrencyCode,
		routeFallbackCurrencyCode,
	);

	const onBulkUserFieldsFetchSuccess = useCallback(
		(userFieldsData: any) => {
			dispatch(
				receiveBulkUserFields({
					productIdUserFieldsMap: userFieldsData,
				}),
			);
		},
		[dispatch],
	);

	const onBulkUserFieldsSettled = useCallback(
		(userFieldsData: any, err: any) => {
			if (err || !pricingStore) return;
			const updatedPricingStore = Object.entries(pricingStore).reduce(
				(acc: Record<string, Pricing>, [tgid, pricing]) => {
					acc[tgid] = {
						...pricing,
						userFields: userFieldsData?.[tgid],
					};
					return acc;
				},
				{},
			);
			dispatch(setBulkBookingUserFields(tgids, updatedPricingStore));
		},
		[dispatch, pricingStore, tgids],
	);

	const queryKey = [QUERY_KEYS.BULK_USER_FIELDS, currencyCode, lang];

	const { refetch, isFetching, isLoading, isError, isSuccess, isRefetching } =
		useQuery(
			createQuery({
				queryKey,
				queryFn: () => fetchBulkUserFields(tgids, state),
				enabled,
				onSuccess: onBulkUserFieldsFetchSuccess,
				onSettled: onBulkUserFieldsSettled,
				onError: (error: any) =>
					onAPIFetchError(dispatch, error, 'api/v1/user-field'),
			}),
		);

	return {
		isBulkUserFieldsLoading: isLoading,
		isBulkUserFieldsFetching: isFetching || isRefetching,
		isBulkUserFieldsError: isError,
		isBulkUserFieldsSuccess: isSuccess,
		refetchBulkUserFields: refetch,
	};
};
