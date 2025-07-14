import { useCallback, useEffect, useMemo, useRef } from 'react';

import { trackEvent } from 'Utils/analytics';
import type { TSupportedPaymentMethods } from 'Utils/mappedProps';
import { trackPayPalPayLaterStatusEventProps } from 'Utils/paymentMethods/payPal/payPalPayLaterUtils';
import type { TPaypalConfig } from 'Utils/paymentUtils';
import { embedPaypalSDKScript } from 'Utils/paymentUtils';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import type { TPaymentMethod } from 'Constants/constants';
import { PAYMENT_METHOD, PAYPAL_SDK } from 'Constants/constants';

type TPayPalPayLaterMessageProps = {
	supportedPaymentMethods: TSupportedPaymentMethods;
	checkoutAmount: number;
};

const paypalPayLaterMessageContainerId = 'paypal-pay-later-message-container';

export const PayPalPayLaterMessage = ({
	supportedPaymentMethods,
	checkoutAmount,
}: TPayPalPayLaterMessageProps) => {
	const isPayPalPayLaterMessageRendered = useRef(false);

	useEffect(() => {
		trackEvent({
			eventName:
				ANALYTICS_EVENTS.PAYPAL_PAY_LATER.PAY_LATER_MESSAGE_RENDERED,
			...trackPayPalPayLaterStatusEventProps({
				supportedPaymentMethods,
				status: isPayPalPayLaterMessageRendered.current,
			}),
		});
	}, []);

	const paypalPayLaterMessageConfig = useMemo(
		() =>
			supportedPaymentMethods?.filter(
				({ paymentMethod }: { paymentMethod: TPaymentMethod }) =>
					paymentMethod === PAYMENT_METHOD.PAYPAL_PAY_LATER,
			)?.[0],
		[supportedPaymentMethods],
	);

	const initialisePaypalPayLaterMessage = useCallback(() => {
		window.paypal
			?.Messages?.({
				onRender: () => {
					isPayPalPayLaterMessageRendered.current = true;
				},
				onClick: () => {
					trackEvent({
						eventName: ANALYTICS_EVENTS.CHECKOUT_PAGE_CTA_CLICKED,
						...trackPayPalPayLaterStatusEventProps({
							supportedPaymentMethods,
							checkoutAmount: checkoutAmount,
						}),
						[ANALYTICS_PROPERTIES.CTA_TYPE]:
							'Paypal Pay Later - Learn More',
					});
				},
			})
			.render(`#${paypalPayLaterMessageContainerId}`);
	}, [paypalPayLaterMessageContainerId]);

	useEffect(() => {
		if (document.getElementById(PAYPAL_SDK)) {
			initialisePaypalPayLaterMessage();
		} else if (
			paypalPayLaterMessageConfig?.metadata?.scriptUrl &&
			paypalPayLaterMessageConfig?.metadata?.parameters
		) {
			embedPaypalSDKScript({
				paypalConfig: paypalPayLaterMessageConfig as TPaypalConfig,
				callback: initialisePaypalPayLaterMessage,
			});
		}
	}, [initialisePaypalPayLaterMessage, paypalPayLaterMessageConfig]);

	return (
		<div
			data-pp-style-text-size='14'
			data-pp-style-layout='text'
			data-pp-style-logo-type='inline'
			data-pp-amount={checkoutAmount}
			id={paypalPayLaterMessageContainerId}
		/>
	);
};

export const renderPayPalPayLaterMessage = ({
	supportedPaymentMethods,
	checkoutAmount,
}: TPayPalPayLaterMessageProps) => {
	return (
		<PayPalPayLaterMessage
			supportedPaymentMethods={supportedPaymentMethods}
			checkoutAmount={checkoutAmount}
		/>
	);
};
