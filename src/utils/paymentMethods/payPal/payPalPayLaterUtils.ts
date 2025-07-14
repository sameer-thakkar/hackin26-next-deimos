import type { TSupportedPaymentMethods } from 'Utils/mappedProps';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { PAYMENT_METHOD } from 'Constants/constants';

export const payPalPayLaterStatus = ({
	supportedPaymentMethods,
}: {
	supportedPaymentMethods: TSupportedPaymentMethods;
}) => {
	const paypalPayLaterMethod = supportedPaymentMethods?.find(
		({ paymentMethod }) =>
			paymentMethod === PAYMENT_METHOD.PAYPAL_PAY_LATER,
	);

	const findIndexOfPaymentMethod = supportedPaymentMethods?.findIndex(
		method => method.paymentMethod === PAYMENT_METHOD.PAYPAL_PAY_LATER,
	);

	return {
		isPromotionalMessagingEnabled:
			paypalPayLaterMethod?.metadata?.isPromotionalMessagingEnabled,
		paymentGateway: paypalPayLaterMethod?.paymentGateway,
		paymentGatewayType: paypalPayLaterMethod?.paymentGatewayType,
		paymentMethod: paypalPayLaterMethod?.paymentMethod,
		noOfPaymentOptions: supportedPaymentMethods?.length,
		ranking: findIndexOfPaymentMethod ? findIndexOfPaymentMethod + 1 : -1,
		isPayPalPayLaterMethodAvailable: !!paypalPayLaterMethod,
	};
};

export const trackPayPalPayLaterStatusEventProps = ({
	supportedPaymentMethods,
	checkoutAmount,
	status,
}: {
	supportedPaymentMethods: TSupportedPaymentMethods;
	checkoutAmount?: number;
	status?: boolean;
}) => {
	const {
		paymentGateway,
		paymentGatewayType,
		paymentMethod,
		noOfPaymentOptions,
		ranking: payPalPayLaterPaymentRanking,
	} = payPalPayLaterStatus({
		supportedPaymentMethods,
	});

	return {
		[ANALYTICS_PROPERTIES.NO_OF_PAYMENT_OPTIONS]: noOfPaymentOptions,
		[ANALYTICS_PROPERTIES.PAYMENT_GATEWAY]: paymentGateway,
		[ANALYTICS_PROPERTIES.PAYMENT_GATEWAY_TYPE]: paymentGatewayType,
		[ANALYTICS_PROPERTIES.PAYMENT_TYPE]: paymentMethod,
		[ANALYTICS_PROPERTIES.RANKING]: payPalPayLaterPaymentRanking,
		...(status !== undefined && {
			Status: status ? 'Enabled' : 'Disabled',
		}),
		...(checkoutAmount && {
			[ANALYTICS_PROPERTIES.CART_VALUE]: checkoutAmount,
		}),
	};
};
