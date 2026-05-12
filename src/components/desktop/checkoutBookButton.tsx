import Icon from '@headout/aer/src/atoms/Icon';
import { Button } from '@headout/eevee';

import ApplePayButton from 'Components/common/applePayButton';
import GooglePayButton from 'Components/common/googlePayButton';
import { notify } from 'Components/common/notify';
import PayPalButton from 'Components/common/payPal/payPalButton';
import { PayPalPayLaterButton } from 'Components/common/payPal/payPalPayLaterButton';

import { useGetButtonState } from 'Hooks/useGetCheckoutButtonState';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import type { TPaymentMethod } from 'Constants/constants';
import { PAYMENT_METHOD } from 'Constants/constants';

import lock from 'Static/svg/desktop/lock.svg';

type TCheckoutBookButton = {
	resetBookingResponseOnError?: boolean;
	lang?: string;
	onBookNowClick?: () => void;
	bookButtonText?: string;
	showLock?: boolean;
	paymentMethod?: TPaymentMethod;
	deactivated?: boolean;
	clickToActionLoadingState?: boolean;
	validateBookingRequest?: () => { isValid: boolean; error: any } | undefined;
	getBookingRequest?: () => void;
	paypalOnClick?: (
		position: string,
		applePaySession?: any,
	) => Promise<unknown> | undefined;
	onPaymentCapture?: () => void;
	maxPaxException?: string | null;
	position?: 'Checkout Form' | 'Itinerary Card';
	shouldRedirectToRetryPage?: boolean;
};
const CheckoutBookButton = ({
	resetBookingResponseOnError = true,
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
	maxPaxException = null,
	position = 'Checkout Form',
	shouldRedirectToRetryPage = true,
}: TCheckoutBookButton) => {
	const intl = useIntlAdapter();
	let bookingButtonText = bookButtonText || intl.t('CPCB_CONFIRM_N_PAY');
	const { isButtonDisabled, isButtonLoading } = useGetButtonState();

	switch (paymentMethod) {
		case PAYMENT_METHOD.APPLE_PAY:
			return (
				<ApplePayButton
					lang={lang}
					onClick={onBookNowClick}
					disabled={isButtonLoading}
				/>
			);

		case PAYMENT_METHOD.GOOGLE_PAY:
			return (
				<GooglePayButton
					onClick={onBookNowClick}
					lang={lang}
					disabled={isButtonLoading}
				/>
			);

		case PAYMENT_METHOD.PAYPAL:
			return (
				<PayPalButton
					paypalSDKOnClick={paypalOnClick}
					validateRequest={validateBookingRequest}
					getBookingRequest={getBookingRequest}
					onPaymentCapture={onPaymentCapture}
					shouldRedirectToRetryPage={shouldRedirectToRetryPage}
					resetBookingResponseOnError={resetBookingResponseOnError}
				/>
			);

		case PAYMENT_METHOD.PAYPAL_PAY_LATER:
			return (
				<PayPalPayLaterButton
					paypalSDKOnClick={paypalOnClick}
					validateRequest={validateBookingRequest}
					getBookingRequest={getBookingRequest}
					onPaymentCapture={onPaymentCapture}
					position={position}
					resetBookingResponseOnError={resetBookingResponseOnError}
				/>
			);

		default:
			return (
				<Button
					as={'button'}
					icon={showLock && <Icon src={lock} height={2} />}
					primaryText={bookingButtonText}
					onClick={
						maxPaxException
							? () =>
									notify.show({
										text: maxPaxException,
										type: 'error',
										timeout: 3000,
									})
							: onBookNowClick
					}
					data-qa-marker='Confirm & pay'
					state={
						isButtonLoading || clickToActionLoadingState
							? 'loading'
							: isButtonDisabled ||
							  (deactivated && !maxPaxException)
							? 'disabled'
							: 'default'
					}
				/>
			);
	}
};

export default CheckoutBookButton;
