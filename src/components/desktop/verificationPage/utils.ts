import type { TPaymentAnimationProps } from 'src/types/paymentVerification';

import type { TPaymentMethod } from 'Constants/constants';
import { PAYMENT_METHOD } from 'Constants/constants';

import {
	HeadoutPaymentConfirmationCard,
	StandardPaymentSuccessScreen,
	WalletPaymentSuccessScreen,
} from './index';

export interface AnimationComponentProps {
	paymentMethod?: TPaymentMethod;
	skipAnimation?: boolean;
	amount: number | undefined;
	tgid?: string;
}

interface PaymentSuccessConfig {
	component: React.ComponentType<AnimationComponentProps>;
	delay: number;
}

/**
 * Determines the appropriate animation component and delay based on payment method and source
 *
 * @param paymentMethod - The payment method used for the transaction
 * @param isFromMBs - Whether the user is from microbrands or Headout
 * @returns Configuration object with animation component and delay duration
 */
export const getAnimationConfig = (
	paymentMethod: TPaymentAnimationProps['paymentMethod'],
	isFromMBs?: boolean,
): PaymentSuccessConfig => {
	// If user is from Headout only (not MBs)
	if (!isFromMBs) {
		return {
			component: HeadoutPaymentConfirmationCard,
			delay: 2400, // 2.4 seconds
		};
	}

	// If user is from MBs, determine based on payment method
	switch (paymentMethod) {
		case PAYMENT_METHOD.GOOGLE_PAY:
		case PAYMENT_METHOD.CARD:
		case PAYMENT_METHOD.FPX_ONLINE_BANKING:
		case PAYMENT_METHOD.IDEAL:
		case PAYMENT_METHOD.AFFIRM:
		case PAYMENT_METHOD.PAYPAL:
		case PAYMENT_METHOD.PAYPAL_PAY_LATER:
			return {
				component: StandardPaymentSuccessScreen,
				delay: 13050, // 13.05 seconds
			};
		case PAYMENT_METHOD.APPLE_PAY:
		case PAYMENT_METHOD.REVOLUT_PAY:
			return {
				component: WalletPaymentSuccessScreen,
				delay: 11750, // 11.75 seconds
			};
		default:
			// Default for MBs
			return {
				component: StandardPaymentSuccessScreen,
				delay: 13050, // 13.05 seconds
			};
	}
};
