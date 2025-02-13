import Icon from '@headout/aer/src/atoms/Icon';
import { Button } from '@headout/eevee';

import ApplePayButton from 'Components/common/applePayButton';
import GooglePayButton from 'Components/common/googlePayButton';
import PayPalButton from 'Components/common/payPalButton';

import type { TPaymentMethod } from 'Constants/constants';
import { PAYMENT_METHOD } from 'Constants/constants';
import { strings } from 'Constants/strings';

import lock from 'Static/svg/desktop/lock.svg';

type TCheckoutBookButton = {
	lang?: string;
	onBookNowClick?: () => void;
	bookButtonText?: string;
	showLock?: boolean;
	paymentMethod?: TPaymentMethod;
	deactivated?: boolean;
	clickToActionLoadingState?: boolean;
	validateBookingRequest?: () => {
		isValid: boolean;
		error: any;
	};
	getBookingRequest?: () => void;
	paypalOnClick?: (
		position: string,
		applePaySession?: any,
	) => Promise<unknown> | undefined;
	onPaymentCapture?: () => void;
};
const CheckoutBookButton = ({
	lang,
	onBookNowClick = () => null,
	bookButtonText,
	showLock,
	paymentMethod,
	deactivated,
	clickToActionLoadingState = false,
	validateBookingRequest = () => ({
		isValid: false,
		error: null,
	}),
	getBookingRequest = () => null,
	paypalOnClick = () => undefined,
	onPaymentCapture = () => null,
}: TCheckoutBookButton) => {
	let bookingButtonText = bookButtonText || strings.CPCB_CONFIRM_N_PAY;
	let isButtonDisabled = false;
	let isButtonLoading = false;

	switch (paymentMethod) {
		case PAYMENT_METHOD.APPLE_PAY:
			return <ApplePayButton lang={lang} onClick={onBookNowClick} />;

		case PAYMENT_METHOD.GOOGLE_PAY:
			return <GooglePayButton onClick={onBookNowClick} lang={lang} />;

		case PAYMENT_METHOD.PAYPAL:
			return (
				<PayPalButton
					lang={lang}
					onClick={onBookNowClick}
					paypalSDKOnClick={paypalOnClick}
					validateRequest={validateBookingRequest}
					getBookingRequest={getBookingRequest}
					onPaymentCapture={onPaymentCapture}
				/>
			);

		default:
			return (
				<Button
					as={'button'}
					icon={showLock && <Icon src={lock} height={2} />}
					primaryText={bookingButtonText}
					onClick={onBookNowClick}
					data-qa-marker={bookingButtonText}
					state={
						isButtonLoading || clickToActionLoadingState
							? 'loading'
							: isButtonDisabled && deactivated
							? 'disabled'
							: 'default'
					}
				/>
			);
	}
};

export default CheckoutBookButton;
