import { useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Cookies from 'js-cookie';

import embedScript from 'Components/common/embedScript';
import { useBookingState } from 'Components/desktop/bookingItineraryCard/hooks/useBookingState';

import { loadCheckoutLibrary } from 'Utils/bookingFlowUtils';
import {
	getGooglePayMerchantInfo,
	isPaymentGatewaySupported,
} from 'Utils/paymentUtils';
import { getTourCityCode } from 'Utils/productUtils';
import {
	getPaymentGatewayCredentials,
	getSupportedPaymentMethods,
} from 'Utils/stateUtils';

import { fetchPaymentGateway } from 'Thunks/paymentGateway';

import { PAYMENT_GATEWAY_TYPE } from 'Constants/constants';

export const usePaymentGateway = () => {
	const { id, product, lang, userCountryCode, host } = useBookingState();
	const dispatch = useDispatch();
	const supportedPaymentMethods = useSelector(getSupportedPaymentMethods);
	const paymentGatewayCredentials = useSelector(getPaymentGatewayCredentials);
	const retriggerPayment = useRef(true);

	const fetchPaymentDetails = async () => {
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
				...(merchantInfo && { merchantInfo }),
			}),
		);
	};

	useEffect(() => {
		if (!(window as any).google?.payments) {
			embedScript({
				id: 'google-pay-script',
				type: 'text/javascript',
				scriptAsync: true,
				scriptSrc: 'https://pay.google.com/gp/p/js/pay.js',
				isServer: typeof window === 'undefined',
				callback: async () => {
					fetchPaymentDetails();
				},
			});
		}
	}, []);

	useEffect(() => {
		if (retriggerPayment.current && supportedPaymentMethods?.length > 0) {
			retriggerPayment.current = false;
			if (
				isPaymentGatewaySupported({
					supportedPaymentMethods,
					paymentGatewayType: PAYMENT_GATEWAY_TYPE.CHECKOUT,
				})
			) {
				loadCheckoutLibrary();
			}
			fetchPaymentDetails();
		}
	}, [supportedPaymentMethods]);
};
