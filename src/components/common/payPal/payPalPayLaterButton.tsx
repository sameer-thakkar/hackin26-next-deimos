import { useEffect, useMemo } from 'react';

import { css } from '@headout/pixie/css';

import { usePayPalFunctions } from 'Hooks/payment/usePayPalFunctions';
import { useAppSelector } from 'Hooks/useAppSelector';
import { trackEvent } from 'Utils/analytics';
import { sendException } from 'Utils/coralogix/log';
import { trackPayPalPayLaterStatusEventProps } from 'Utils/paymentMethods/payPal/payPalPayLaterUtils';
import { embedPaypalSDKScript } from 'Utils/paymentUtils';
import { getSupportedPaymentMethods } from 'Utils/stateUtils';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import type { TPaymentMethod } from 'Constants/constants';
import { LOG_LEVELS, PAYMENT_METHOD, PAYPAL_SDK } from 'Constants/constants';

type PayPalPayLaterButtonPropsType = {
	paypalSDKOnClick: (...arg: any) => Promise<any> | undefined;
	validateRequest: () => { isValid: boolean; error: any } | undefined;
	getBookingRequest: () => any;
	onPaymentCapture: () => void;
	position?: 'Checkout Form' | 'Itinerary Card';
	shouldRedirectToRetryPage?: boolean;
	resetBookingResponseOnError?: boolean;
};

export const PayPalPayLaterButton = ({
	paypalSDKOnClick,
	validateRequest,
	getBookingRequest,
	onPaymentCapture,
	position = 'Checkout Form',
	shouldRedirectToRetryPage,
	resetBookingResponseOnError,
}: PayPalPayLaterButtonPropsType) => {
	const supportedPaymentMethods = useAppSelector(getSupportedPaymentMethods);

	const { createOrder, onApprove, onCancel, onError, onClick } =
		usePayPalFunctions({
			paypalSDKOnClick,
			validateRequest,
			getBookingRequest,
			onPaymentCapture,
			buttonType: 'payLater',
			shouldRedirectToRetryPage,
			resetBookingResponseOnError,
		});

	const paypalPayLaterConfig = useMemo(
		() =>
			supportedPaymentMethods?.filter(
				({ paymentMethod }: { paymentMethod: TPaymentMethod }) =>
					paymentMethod === PAYMENT_METHOD.PAYPAL_PAY_LATER,
			)?.[0],
		[supportedPaymentMethods],
	);

	const paypalContainerId = useMemo(
		() => `paypal-pay-later-button-container-${Date.now()}`,
		[],
	);

	const initialisePaypalPayLaterButton = () => {
		return window.paypal?.Buttons({
			fundingSource: window.paypal.FUNDING.PAYLATER,
			style: {
				borderRadius: 12,
				disableMaxWidth: true,
				height: 48,
				color: 'gold',
			},
			createOrder,
			onApprove,
			onCancel,
			onError,
			onClick,
		});
	};

	useEffect(() => {
		const renderButton = () => {
			const button = initialisePaypalPayLaterButton();

			if (button?.isEligible?.()) {
				button.render(`#${paypalContainerId}`);
			} else {
				sendException({
					exception: 'PayPal Pay Later Button Not Eligible',
					severity: LOG_LEVELS.WARNING as any,
					methodName: 'renderButton_PaypalPayLaterButton',
					metaData: {},
				});
			}
			trackEvent({
				eventName:
					ANALYTICS_EVENTS.PAYPAL_PAY_LATER.PAY_LATER_BUTTON_RENDERED,
				...trackPayPalPayLaterStatusEventProps({
					supportedPaymentMethods,
					status: !!button?.isEligible?.(),
				}),
				[ANALYTICS_PROPERTIES.POSITION]: position,
			});
		};

		if (document.getElementById(PAYPAL_SDK)) {
			renderButton();
		} else if (paypalPayLaterConfig) {
			embedPaypalSDKScript({
				paypalConfig: paypalPayLaterConfig,
				callback: renderButton,
			});
		}

		// eslint-disable-next-line react-hooks/exhaustive-deps -- onlyOnMount
	}, []);

	return (
		<div
			className={css({
				width: '100%',
			})}
			id={paypalContainerId}
		/>
	);
};
