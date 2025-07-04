import { useCallback, useRef } from 'react';
import type { RootStateOrAny } from 'react-redux';
import { useDispatch, useSelector } from 'react-redux';
import Cookies from 'js-cookie';

import { useBookingState } from 'Components/desktop/bookingItineraryCard/hooks/useBookingState';

import {
	getGooglePayMerchantInfo,
	getPaymentMethodInfo,
} from 'Utils/paymentUtils';
import { getTourCityCode } from 'Utils/productUtils';
import {
	getPaymentGatewayCredentials,
	getSupportedPaymentMethods,
} from 'Utils/stateUtils';

import { fetchPaymentGateway } from 'Thunks/paymentGateway';

import type { TPaymentGatewayType } from 'Constants/constants';
import {
	PAYMENT_GATEWAY_TYPE,
	PAYMENT_METHOD,
	PAYMENT_PLAN,
} from 'Constants/constants';

import { useRnpl } from './useRnpl';

export const useRnplPGResolution = () => {
	const dispatch = useDispatch();
	const { isReserveNowPayLaterFlowEnabled } = useRnpl();
	const isRnplFlowEnabled = isReserveNowPayLaterFlowEnabled();
	const { host, id, lang, product, userCountryCode } = useBookingState();
	const { supportedPaymentMethods, paymentGatewayCredentials } = useSelector(
		(state: RootStateOrAny) => ({
			supportedPaymentMethods: getSupportedPaymentMethods(state),
			paymentGatewayCredentials: getPaymentGatewayCredentials(state),
		}),
	);
	const paymentMethodInfo = getPaymentMethodInfo({
		supportedPaymentMethods,
		paymentMethod: PAYMENT_METHOD.CARD,
	});
	const paymentGatewayType =
		paymentMethodInfo?.paymentGatewayType as TPaymentGatewayType;
	const paymentGatewayFetchController = useRef<AbortController | null>(null);
	const paymentGatewayInitialGatewayType = useRef<TPaymentGatewayType | null>(
		null,
	);

	const fetchPaymentDetails = useCallback(
		async (isReserveNowPayLaterSelected: boolean) => {
			paymentGatewayFetchController.current = new AbortController();

			const merchantInfo = getGooglePayMerchantInfo({
				supportedPaymentMethods,
				paymentGatewayCredentials,
				host,
			});

			dispatch(
				fetchPaymentGateway({
					ids: [id],
					lang,
					tourCity: getTourCityCode(product),
					userCountryCode,
					cookies: Cookies.get(),
					paymentPlan: isReserveNowPayLaterSelected
						? PAYMENT_PLAN.BOOK_NOW_PAYLATER
						: PAYMENT_PLAN.PAY_NOW,
					signal: paymentGatewayFetchController?.current.signal,
					cleanupHandler: () => {
						paymentGatewayFetchController.current = null;
					},
					...(merchantInfo && { merchantInfo }),
				}),
			);
		},
		[
			supportedPaymentMethods,
			paymentGatewayCredentials,
			host,
			dispatch,
			id,
			lang,
			product,
			userCountryCode,
		],
	);

	const handlePaymentGatewayResolution = useCallback(
		(isReserveNowPayLaterSelected: boolean) => {
			// Only fire up the fetch if initial gateway type is not Checkout and this ref is used to store the initial gateway type
			if (paymentGatewayInitialGatewayType.current === null) {
				paymentGatewayInitialGatewayType.current = paymentGatewayType;
			}

			if (
				isRnplFlowEnabled &&
				paymentGatewayInitialGatewayType.current !==
					PAYMENT_GATEWAY_TYPE.CHECKOUT
			) {
				paymentGatewayFetchController.current?.abort();
				paymentGatewayFetchController.current = null;
				fetchPaymentDetails(isReserveNowPayLaterSelected);
			}
		},
		[isRnplFlowEnabled, paymentGatewayType, fetchPaymentDetails],
	);

	return { handlePaymentGatewayResolution };
};
