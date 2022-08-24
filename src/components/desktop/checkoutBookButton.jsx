import React from 'react';
import {
	Button,
	Container,
	ContainerItem,
	Icon,
	TextBlock as Text,
} from '@headout/aer';
import { BOOKING_STATUS, PAYMENT_METHOD } from 'Constants/constants';
import TYPE_LABELS from 'Static/typography/labels';
import { strings } from 'Constants/strings';
import lock from 'Static/svg/desktop/lock.svg';
import colors from 'Static/typography/colors';
import Conditional from 'Components/common/conditional';
import GooglePayButton from 'Components/common/googlePayButton';
import ApplePayButton from 'Components/common/applePayButton';
import PayPalButton from 'Components/common/payPalButton';

const CheckoutBookButton = ({
	lang,
	bookingStatus,
	onBookNowClick,
	bookButtonText,
	showLock,
	paymentMethod,
	deactivated,
}) => {
	let bookingButtonText = bookButtonText || strings.CPCB_CONFIRM_N_PAY;
	let isButtonDisabled = false;
	if (bookingStatus === BOOKING_STATUS.ON_REQUEST) {
		bookingButtonText = strings.CPCB_ON_REQUEST;
		isButtonDisabled = true;
	} else if (bookingStatus === BOOKING_STATUS.PENDING) {
		bookingButtonText = strings.CPCB_PENDING;
		isButtonDisabled = true;
	}
	let bgcolor = deactivated ? colors.GREY_DS.G5 : colors.PURPS;

	if (paymentMethod === PAYMENT_METHOD.APPLE_PAY) {
		return <ApplePayButton lang={lang} onClick={onBookNowClick} />;
	}
	if (paymentMethod === PAYMENT_METHOD.GOOGLE_PAY) {
		return <GooglePayButton onClick={onBookNowClick} lang={lang} />;
	}
	if (paymentMethod === PAYMENT_METHOD.PAYPAL) {
		return <PayPalButton lang={lang} onClick={onBookNowClick} />;
	}

	return (
		<Button
			width='full'
			tailwind='rounded-lg p-1.5'
			handleClick={onBookNowClick}
			id='checkout-book-button'
			bgcolor={bgcolor}
			disabled={isButtonDisabled}
		>
			<Container justify='center' align='center'>
				<Conditional if={showLock}>
					<ContainerItem>
						<Icon src={lock} height={2} />
					</ContainerItem>
				</Conditional>
				<Container tailwind='ml-1' align='end'>
					<Text
						typeSetLabel={TYPE_LABELS.BUTTON_BIG}
						className='block'
						color='white'
						weight='bold'
						style={{ whiteSpace: 'pre' }}
					>
						{bookingButtonText}
					</Text>
				</Container>
			</Container>
		</Button>
	);
};

export default CheckoutBookButton;
