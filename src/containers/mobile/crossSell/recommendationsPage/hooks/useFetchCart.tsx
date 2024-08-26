import { useCallback, useState } from 'react';
import { useDispatch } from 'react-redux';
import { useQuery } from '@tanstack/react-query';
import { CartItem, CartResponse } from 'src/types/cart';

import { trackEvent } from 'Utils/analytics';
import { ENDPOINTS } from 'Utils/apiEndpoints';
import { createQuery, onAPIFetchError } from 'Utils/crossSell/baseUtils';
import {
	getApiCurrencyParameter,
	getApiLanguageParameter,
} from 'Utils/fetchUtils';
import fetchWrapper from 'Utils/fetchWrapper';
import { QUERY_KEYS, queryClient } from 'Utils/queryClient';
import { getApiCDNBaseUrlV2 } from 'Utils/urlUtils';

import { bulkResetBookingStore, setCartBookingObjects } from 'Actions/booking';
import { receiveCartBreakup } from 'Actions/breakup';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { HSID_DEFAULT_VALUE } from 'Constants/constants';
import { EXPERIMENT_NAMES } from 'Constants/experiments';

import { CROSS_SELL_EVENT_PROPERTIES } from '../../providers/Analytics';

import { useCartState } from './useCartState';

const fetchCart = async ({
	state,
	tourGroupId,
	populateBreakup = false,
	lang,
	hsid,
	currencyCode,
}: {
	state: any;
	tourGroupId: string | number;
	hsid: string;
	currency?: string;
	populateBreakup?: boolean;
	lang: string;
	currencyCode: string;
}) => {
	if (!tourGroupId) return;

	const hostName = getApiCDNBaseUrlV2({ state });

	const tgidVsCartSelections: Record<string | number, CartItem> = {};
	const currencyParam = getApiCurrencyParameter(state, currencyCode);
	const langParam = getApiLanguageParameter(lang, true);

	const cartUrl = `${hostName}${ENDPOINTS.CART}?baseTourGroupId=${tourGroupId}&populateBreakup=${populateBreakup}${currencyParam}${langParam}`;

	try {
		const response = await fetchWrapper(cartUrl, {
			hsid,
		});
		const cartData: CartResponse = await response.json();

		cartData.cartItems.forEach(item => {
			tgidVsCartSelections[item.tourGroupId] = item;
		});
		const unavailableBaseTourGroup = cartData.unavailableCartItems.find(
			item => item.tourGroupId == tourGroupId,
		);
		if (unavailableBaseTourGroup)
			tgidVsCartSelections[unavailableBaseTourGroup.tourGroupId] = {
				...unavailableBaseTourGroup,
				isUnAvailable: true,
			};

		return { tgidVsCartSelections, breakup: cartData.breakup };
	} catch (e) {
		return { tgidVsCartSelections, breakup: null };
	}
};

export const useFetchCart = ({
	tourGroupId,
	populateBreakup,
}: {
	tourGroupId: number;
	populateBreakup: boolean;
}) => {
	const dispatch = useDispatch();
	const { state, hsid, lang, currencyCode } = useCartState();
	const [isCartNotFound, toggleCartNotFound] = useState<boolean>(false);
	const [isBaseProductUnavailable, toggleBaseProductNotAvailable] =
		useState<boolean>(false);

	const onCartFetchSuccess = useCallback(
		({
			tgidVsCartSelections,
			breakup,
		}: {
			tgidVsCartSelections: Record<string | number, CartItem>;
			breakup: Record<string, any>;
		}) => {
			if (Object.keys(tgidVsCartSelections ?? {}).length === 0) {
				toggleCartNotFound(true);
				trackEvent({
					eventName: 'Error Viewed',
					[CROSS_SELL_EVENT_PROPERTIES.ERROR]: 'Cart Refresh',
				});
			}
			if (tgidVsCartSelections?.[tourGroupId]?.isUnAvailable) {
				toggleBaseProductNotAvailable(true);
				trackEvent({
					eventName: 'Error Viewed',
					[CROSS_SELL_EVENT_PROPERTIES.ERROR]: 'No Inventory',
					[ANALYTICS_PROPERTIES.TGID]: tourGroupId,
					[CROSS_SELL_EVENT_PROPERTIES.IS_BASE_TGID]: true,
				});
			}
			dispatch(
				bulkResetBookingStore({
					tgids: Object.keys(tgidVsCartSelections),
				}),
			);
			dispatch(
				setCartBookingObjects({
					bookingObjects: tgidVsCartSelections,
					lang,
				}),
			);

			if (populateBreakup && breakup) {
				dispatch(
					receiveCartBreakup({
						breakup,
						timestamp: new Date().getTime(),
					}),
				);
			}

			queryClient.refetchQueries([QUERY_KEYS.BULK_PRODUCT]);
		},
		[dispatch, populateBreakup],
	);

	const queryKey = [
		QUERY_KEYS.CART,
		populateBreakup,
		hsid,
		lang,
		currencyCode,
	];

	const { isFetching, isLoading, isError, isRefetching, isSuccess, refetch } =
		useQuery(
			createQuery({
				queryKey,
				queryFn: () =>
					fetchCart({
						state,
						tourGroupId,
						populateBreakup,
						hsid,
						lang,
						currencyCode,
					}),
				enabled: hsid && hsid !== HSID_DEFAULT_VALUE,
				onSuccess: onCartFetchSuccess,
				onError: (error: any) =>
					onAPIFetchError(dispatch, error, ENDPOINTS.CART),
			}),
		);

	return {
		isCartFetching: isFetching || isRefetching,
		isCartLoading: isLoading,
		refetchCart: refetch,
		isCartFetchError: isError,
		isCartFetchSuccess: isSuccess,
		isCartNotFound,
		isBaseProductUnavailable,
	};
};
