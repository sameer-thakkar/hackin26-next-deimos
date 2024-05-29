import Button from '@headout/aer/src/atoms/Button';
import Icon from '@headout/aer/src/atoms/Icon';

import ApplePayButton from 'Components/common/applePayButton';
import GooglePayButton from 'Components/common/googlePayButton';
import PayPalButton from 'Components/common/payPalButton';

import { BOOKING_STATUS, PAYMENT_METHOD } from 'Constants/constants';
import { strings } from 'Constants/strings';

import lock from 'Static/svg/desktop/lock.svg';

const CheckoutBookButton = ({
	lang,
	bookingStatus,
	onBookNowClick,
	bookButtonText,
	showLock,
	paymentMethod,
	deactivated,
	clickToActionLoadingState = false,
	validateBookingRequest = () => null,
	getBookingRequest = () => null,
	paypalOnClick = () => null,
	onPaymentCapture = () => null,
}: any) => {
	let bookingButtonText = bookButtonText || strings.CPCB_CONFIRM_N_PAY;
	let isButtonDisabled = false;
	let isButtonLoading = false;
	if (bookingStatus === BOOKING_STATUS.ON_REQUEST) {
		isButtonLoading = true;
		bookingButtonText = strings.CPCB_ON_REQUEST;
		isButtonDisabled = true;
	} else if (bookingStatus === BOOKING_STATUS.PENDING) {
		bookingButtonText = strings.CPCB_PENDING;
		isButtonLoading = true;
		isButtonDisabled = true;
	}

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
					size='large'
					color='purps'
					variant='primary'
					icon={showLock && <Icon src={lock} height={2} />}
					isLoading={isButtonLoading || clickToActionLoadingState}
					text={bookingButtonText}
					height='3rem'
					onClick={onBookNowClick}
					disabled={isButtonDisabled && deactivated}
					data-qa-marker={bookingButtonText}
				/>
			);
	}
};

export default CheckoutBookButton;
