import React from 'react';
import styled from 'styled-components';
import { BOOKING_STATUS, PAYMENT_METHOD } from 'Constants/constants';
import TYPE_LABELS from 'Static/typography/labels';
import { strings } from 'Constants/strings';
import {
	Button,
	Container,
	ContainerItem,
	Icon,
	TextBlock as Text,
} from '@headout/aer';
import lock from 'Static/svg/desktop/lock.svg';
import colors from 'Static/typography/colors';
import Conditional from 'Components/common/conditional';
import { ApplePaySvg } from 'Assets/svg/payment';
import { trackBookingFlowCTAClick } from 'Utils/analytics';
import { useRouter } from 'next/router';
import { EN } from 'Static/labels/english';

const ButtonSvgWrapper = styled.span`
	white-space: pre;
`;

const CheckoutBookButton = ({
	bookingStatus,
	onBookNowClick,
	bookButtonText,
	showLock,
	paymentMethod,
	flowType,
	deactivated,
}) => {
	const router = useRouter();
	let bookingButtonText = bookButtonText || strings.CPCB_CONFIRM_N_PAY;
	let isButtonDisabled = false;
	if (bookingStatus === BOOKING_STATUS.ON_REQUEST) {
		bookingButtonText = strings.CPCB_ON_REQUEST;
		isButtonDisabled = true;
	} else if (bookingStatus === BOOKING_STATUS.PENDING) {
		bookingButtonText = strings.CPCB_PENDING;
		isButtonDisabled = true;
	}

	const onCheckoutClick = e => {
		const {
			query: { id },
		} = router;
		trackBookingFlowCTAClick({
			label: EN.CPCB_CONFIRM_N_PAY,
			tgid: id,
			flowType,
		});
		onBookNowClick(e);
	};

	let bgcolor = colors.PURPS;
	let buttonSvg;
	if (paymentMethod === PAYMENT_METHOD.APPLE_PAY) {
		bgcolor = colors.BLACK;
		bookingButtonText = strings.CHECKOUT_PAGE.BOOK_WITH;
		buttonSvg = (
			<ApplePaySvg
				style={{
					filter: 'invert(1)',
					width: '48px',
				}}
			/>
		);
	}
	if (deactivated) {
		bgcolor = colors.GREY_DS.G5;
	}

	return (
		<Button
			width='full'
			tailwind='rounded-lg p-1.5'
			handleClick={onCheckoutClick}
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
					<Conditional if={buttonSvg}>
						<ButtonSvgWrapper>{buttonSvg}</ButtonSvgWrapper>
					</Conditional>
				</Container>
			</Container>
		</Button>
	);
};

export default CheckoutBookButton;
