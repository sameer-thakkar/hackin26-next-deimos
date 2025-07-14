import type { ReactNode } from 'react';

import {
	AffirmDisabledMessage,
	affirmStatus,
} from 'Components/common/affirmPromotionalMessages';
import type { TAvailablePaymentMethod } from 'Components/common/paymentMethods/multiPaymentMethodSelection';
import { renderPayPalPayLaterMessage } from 'Components/common/payPalPayLaterMessage';

import type { TSupportedPaymentMethods } from 'Utils/mappedProps';
import { payPalPayLaterStatus } from 'Utils/paymentMethods/payPal/payPalPayLaterUtils';

import type { TPaymentMethod } from 'Constants/constants';
import { PAYMENT_METHOD } from 'Constants/constants';

export const modifyPaymentMethodsParams = ({
	availablePaymentMethods,
	supportedPaymentMethods,
	checkoutAmount,
	renderAffirmPromotionalMessage,
}: {
	availablePaymentMethods: TAvailablePaymentMethod[];
	supportedPaymentMethods?: TSupportedPaymentMethods;
	checkoutAmount?: number;
	renderAffirmPromotionalMessage: ({
		isMobile,
	}: {
		isMobile?: boolean;
	}) => ReactNode;
}) => {
	const {
		isAffirmPaymentMethodAvailable,
		isAmountLessThenMinEligibilityAmount,
	} = affirmStatus({
		supportedPaymentMethods,
		checkoutAmount,
	});

	const {
		isPromotionalMessagingEnabled:
			isPayPalPayLaterPromotionalMessagingEnabled,
	} = payPalPayLaterStatus({
		supportedPaymentMethods: supportedPaymentMethods ?? [],
	});

	const AffirmSubText = !isAmountLessThenMinEligibilityAmount
		? renderAffirmPromotionalMessage
		: AffirmDisabledMessage;

	const defaultHandlers: Partial<
		Record<
			TPaymentMethod,
			(
				paymentMethod: TAvailablePaymentMethod,
			) => Partial<TAvailablePaymentMethod>
		>
	> = {
		[PAYMENT_METHOD.AFFIRM]: (paymentMethod: TAvailablePaymentMethod) => ({
			subtext: isAffirmPaymentMethodAvailable
				? AffirmSubText
				: paymentMethod.subtext,
			decreaseOpacity: isAmountLessThenMinEligibilityAmount,
			disabledRadioButton: isAmountLessThenMinEligibilityAmount,
		}),
		[PAYMENT_METHOD.PAYPAL_PAY_LATER]: (
			paymentMethod: TAvailablePaymentMethod,
		) => ({
			subtext: isPayPalPayLaterPromotionalMessagingEnabled
				? renderPayPalPayLaterMessage({
						supportedPaymentMethods: supportedPaymentMethods ?? [],
						checkoutAmount: checkoutAmount ?? 0,
				  })
				: paymentMethod.subtext,
		}),
	};

	return availablePaymentMethods?.map(
		(paymentMethod: TAvailablePaymentMethod) => {
			const handler = defaultHandlers[paymentMethod.value];
			if (handler) {
				return {
					...paymentMethod,
					...handler(paymentMethod),
				};
			}

			return paymentMethod;
		},
	);
};
