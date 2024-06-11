import { ReactElement, useRef, useState } from 'react';
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import Conditional from 'Components/common/conditional';
import { GooglePayButtonWrapper } from 'Components/common/googlePayButton';
import { BookingStateContext } from 'Components/desktop/bookingItineraryCard/hooks/BookingStateContext';
import { useBookingCardCheckoutContext } from 'Components/desktop/bookingItineraryCard/hooks/useBookingCardCheckoutContext';
import { useBreakupContext } from 'Components/desktop/bookingItineraryCard/hooks/useBreakupContext';
import { Navbar } from 'Components/mobile/bookingItineraryCard/components/navbar';

import useDidUpdateEffect from 'Hooks/useDidUpdateEffect';
import { useHasScrolled } from 'Hooks/useHasScrolled';
import useOnScreen from 'Hooks/useOnScreen';
import { trackEvent } from 'Utils/analytics';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import { DiscountBlockWithTransition } from './components/discountBlock';
import { ItineraryDetails } from './components/itineraryDetails';
import { PriceDetailWithTransition } from './components/priceDetail';
import { ItinerarySwipeSheet } from './components/swipesheet';

const NAVBAR_HEIGHT = 56;

const Cover = styled.div<{ $imageUrl: string }>`
	width: 100%;
	position: relative;
	top: -${NAVBAR_HEIGHT}px;
	margin-bottom: -${NAVBAR_HEIGHT}px;
	padding: 1rem;
	padding-top: ${NAVBAR_HEIGHT}px;
`;

const ImageCover = styled(Cover)<{ $imageUrl: string }>`
	background-repeat: no-repeat;
	background-position: center;
	background-size: cover;
	background-image: linear-gradient(
			180deg,
			rgba(17, 17, 17, 0.75) 0%,
			rgba(0, 0, 0, 0) 25%,
			rgba(0, 0, 0, 0) 50%,
			rgba(0, 0, 0, 0) 75%,
			rgba(17, 17, 17, 1) 100%
		),
		url(${({ $imageUrl }) => $imageUrl});

	&::after {
		content: '';
		position: absolute;
		top: 0;
		left: 0;
		width: 100%;
		height: 100%;
		background: linear-gradient(
			0deg,
			rgba(0, 0, 0, 0.3) 0%,
			rgba(0, 0, 0, 0.3) 100%
		);
	}
`;

const BackgroundCover = styled(Cover)`
	background-color: ${colors.BRAND_COLORS.SLATE_BLACK};
`;

const ButtonContainer = styled.div`
	background: ${colors.WHITE};
	padding: 0.75rem 1rem 1rem;
	box-shadow: 0px -4px 12px 0px rgba(0, 0, 0, 0.08);
	display: flex;
	gap: 24px;
	align-items: center;

	${GooglePayButtonWrapper} {
		height: 2.5rem;
	}

	.gpay-card-info-container {
		min-width: revert;
		border-radius: 8px;
	}
	.paypal-button-label-container {
		width: revert;
	}

	.paypal-button.paypal-button-color-gold {
		min-height: 2.5rem;
		border-radius: 8px;
	}

	.paypal-button-text {
		color: #253b80;
		font-size: 14px;
		font-style: normal;
		font-weight: 400;
		line-height: 16px;
		letter-spacing: -0.24px;
		margin-top: 0px;
	}

	& > button {
		${getFontDetailsByLabel(TYPE_LABELS.BUTTON_MEDIUM)}
	}
`;

const FixedContainer = styled.div<{ $isKeyBoardOpen: boolean }>`
	${({ $isKeyBoardOpen }) => !$isKeyBoardOpen && 'position: fixed'};
	bottom: 0;
	z-index: 100;
	width: 100%;
`;

const TimerWrapper = styled.div`
	position: sticky;
	top: ${NAVBAR_HEIGHT}px;
	z-index: 101;

	& > div:first-child {
		margin-bottom: revert;
	}
`;

type BookingItineraryCardPropsType = {
	seatNumbers?: string[];
	isCombo: boolean;
	renderPaymentButton: () => ReactElement | null;
	renderCheckoutTimeRemaining?: () => ReactElement | null;
	showTimerStrip?: boolean;
	isKeyBoardOpen: boolean;
};

const BookingItineraryCard = ({
	seatNumbers,
	isCombo,
	renderPaymentButton,
	isKeyBoardOpen,
	showTimerStrip,
	renderCheckoutTimeRemaining,
}: BookingItineraryCardPropsType) => {
	const { getBookingCardInfo, priceSavedAsString } =
		useBookingCardCheckoutContext({ seatNumbers });
	const { priceAsString } = useBreakupContext();
	const [isCardOutOfView, setCardOutOfView] = useState(false);
	const [isOpen, setIsOpen] = useState(false);

	const wrapperRef = useRef<HTMLDivElement | null>(null);
	const hasScrolled = useHasScrolled(wrapperRef.current as HTMLElement);
	const rootMargin = `-${NAVBAR_HEIGHT + 16}px 0px 0px`;
	const isOutOfView = useOnScreen({
		ref: wrapperRef,
		options: {
			threshold: 0,
			rootMargin,
		},
	});
	const { imageUrl, name } = getBookingCardInfo();
	const Wrapper = imageUrl ? ImageCover : BackgroundCover;
	const paymentButton = renderPaymentButton();

	useDidUpdateEffect(() => {
		if (!isCardOutOfView && !isOutOfView) {
			setCardOutOfView(true);
		}
	}, [isCardOutOfView, isOutOfView]);

	const closeSwipeSheet = (position: string) => {
		trackEvent({
			eventName: 'Itinerary Card Collapsed',
			Placement: position,
		});
		setIsOpen(false);
	};
	const openSwipeSheet = (position: string) => {
		trackEvent({
			eventName: 'Itinerary Card Expanded',
			Placement: position,
		});
		setIsOpen(true);
	};

	return (
		<>
			<Navbar
				isTransparent={!hasScrolled}
				title={strings.MWEB_CHECKOUT_PAGE.REVIEW_AND_PAY}
			/>
			<Wrapper $imageUrl={imageUrl} ref={wrapperRef}>
				<ItineraryDetails
					tourName={name}
					seatNumbers={seatNumbers}
					isCombo={isCombo}
					priceAsString={priceAsString}
					isSwipeSheetOpen={isOpen}
					openDetailsSwipeSheet={openSwipeSheet}
				/>
			</Wrapper>
			<Conditional
				if={
					showTimerStrip &&
					!isCombo &&
					typeof renderCheckoutTimeRemaining === 'function'
				}
			>
				<TimerWrapper>{renderCheckoutTimeRemaining?.()}</TimerWrapper>
			</Conditional>
			<ItinerarySwipeSheet
				isOpen={isOpen}
				imageUrl={imageUrl}
				tourName={name}
				seatNumbers={seatNumbers}
				isCombo={isCombo}
				closeSwipeSheet={closeSwipeSheet}
			/>
			<Conditional if={!!paymentButton}>
				<FixedContainer $isKeyBoardOpen={isKeyBoardOpen}>
					<Conditional if={!!priceSavedAsString && !isOutOfView}>
						<DiscountBlockWithTransition
							priceSavedAsString={priceSavedAsString}
						/>
					</Conditional>
					<ButtonContainer className='checkout-confirm-container'>
						<Conditional if={isCardOutOfView}>
							<PriceDetailWithTransition
								onClick={openSwipeSheet}
								priceAsString={priceAsString}
							/>
						</Conditional>
						{paymentButton}
					</ButtonContainer>
				</FixedContainer>
			</Conditional>
		</>
	);
};

const BookingItineraryCardContextWrapper = (
	props: BookingItineraryCardPropsType,
) => (
	<BookingStateContext>
		<BookingItineraryCard {...props} />
	</BookingStateContext>
);

export default BookingItineraryCardContextWrapper;
