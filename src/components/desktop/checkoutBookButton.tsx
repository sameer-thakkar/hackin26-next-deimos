import React from 'react';
import styled from 'styled-components';

import {
	Button,
	Container,
	ContainerItem,
	Icon,
	TextBlock as Text,
	// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
} from '@headout/aer';

import ApplePayButton from 'Components/common/applePayButton';
import Conditional from 'Components/common/conditional';
import GooglePayButton from 'Components/common/googlePayButton';
import PayPalButton from 'Components/common/payPalButton';

import { BOOKING_STATUS, PAYMENT_METHOD } from 'Constants/constants';
import { strings } from 'Constants/strings';

import lock from 'Static/svg/desktop/lock.svg';
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const TextWrapper = styled.div`
	margin-left: 8px;
`;

const CheckoutBookButton = ({
	lang,
	bookingStatus,
	onBookNowClick,
	bookButtonText,
	showLock,
	paymentMethod,
	deactivated,
	trackGpayExperiment,
}: any) => {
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

	switch (paymentMethod) {
		case PAYMENT_METHOD.APPLE_PAY:
			return <ApplePayButton lang={lang} onClick={onBookNowClick} />;

		case PAYMENT_METHOD.GOOGLE_PAY:
			return (
				<GooglePayButton
					onClick={onBookNowClick}
					lang={lang}
					trackGpayExperiment={trackGpayExperiment}
				/>
			);

		case PAYMENT_METHOD.PAYPAL:
			return <PayPalButton lang={lang} onClick={onBookNowClick} />;

		default:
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
						<TextWrapper>
							<Text
								typeSetLabel={TYPE_LABELS.BUTTON_BIG}
								className='block'
								color='white'
								weight='bold'
								style={{ whiteSpace: 'pre' }}
							>
								{bookingButtonText}
							</Text>
						</TextWrapper>
					</Container>
				</Button>
			);
	}
};

export default CheckoutBookButton;
