import { ReactElement, useMemo, useRef } from 'react';
import { useSelector } from 'react-redux';
import cookie from 'nookies';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import Conditional from 'Components/common/conditional';
import { GooglePayButtonWrapper } from 'Components/common/googlePayButton';
import RenderOneOf from 'Components/common/renderOneOf';
import { useBookingCardCheckoutContext } from 'Components/desktop/bookingItineraryCard/hooks/useBookingCardCheckoutContext';
import { useBreakupContext } from 'Components/desktop/bookingItineraryCard/hooks/useBreakupContext';
import { Navbar } from 'Components/mobile/bookingItineraryCard/components/navbar';
import { CartOrderDetailsSwipeSheet } from 'Components/mobile/crossSell/orderDetails';

import { useBackButtonSwipeSheet } from 'Hooks/useBackAddressableSheet';
import { useHasScrolled } from 'Hooks/useHasScrolled';
import useOnScreen from 'Hooks/useOnScreen';
import { trackEvent } from 'Utils/analytics';
import { getABTestingVariantBySandboxId } from 'Utils/experiments/experimentUtils';
import { getBookingTgids } from 'Utils/stateUtils';

import { COOKIE } from 'Constants/constants';
import { EXPERIMENT_NAMES } from 'Constants/experiments';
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
	id: string;
};

export const BookingItineraryCard = ({
	id,
	seatNumbers,
	isCombo,
	renderPaymentButton,
	isKeyBoardOpen,
	showTimerStrip,
	renderCheckoutTimeRemaining,
}: BookingItineraryCardPropsType) => {
	const { getBookingCardInfo, priceSavedAsString } =
		useBookingCardCheckoutContext({ seatNumbers, id });
	const { priceAsString } = useBreakupContext({ id });
	const { isOpen, setIsOpen } = useBackButtonSwipeSheet(false, 'info');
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
	const { bookingTgids } = useSelector(state => ({
		bookingTgids: getBookingTgids(state),
	}));

	const commonAnalyticsProperties = useMemo(() => {
		const cookies = cookie.get();
		const hsid = cookies[COOKIE.SANDBOX_ID];

		const experimentName = EXPERIMENT_NAMES.CROSS_SELL_EXPERIMENT;
		const experimentVariant = getABTestingVariantBySandboxId(
			EXPERIMENT_NAMES.CROSS_SELL_EXPERIMENT,
			hsid,
			true,
		);

		return {
			'Experiment Name': experimentName,
			'Experiment Variant': experimentVariant,
			'Number of TGIDs in Cart': bookingTgids?.length,
		};
	}, [bookingTgids?.length]);

	const closeSwipeSheet = (position: string) => {
		trackEvent({
			eventName: 'Swipesheet Closed',
			'Swipesheet Type': 'Order Details',
			Position: position,
			...commonAnalyticsProperties,
		});

		setIsOpen(false);
	};

	const openSwipeSheet = (position: string) => {
		trackEvent({
			eventName: 'Checkout Page CTA Clicked',
			'CTA Type': 'Expand Details',

			...commonAnalyticsProperties,
		});
		trackEvent({
			eventName: 'Swipesheet Viewed',
			'Swipesheet Type': 'Order Details',
			Position: position,
			...commonAnalyticsProperties,
		});

		setIsOpen(true);
	};

	return (
		<>
			<Navbar
				id={id}
				isTransparent={!hasScrolled}
				title={strings.MWEB_CHECKOUT_PAGE.REVIEW_AND_PAY}
			/>
			<Wrapper $imageUrl={imageUrl} ref={wrapperRef}>
				<ItineraryDetails
					tourName={name}
					id={id}
					seatNumbers={seatNumbers}
					isCombo={isCombo}
					priceAsString={priceAsString}
					isSwipeSheetOpen={isOpen}
					openDetailsSwipeSheet={openSwipeSheet}
					showClubbedItinerary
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
			<RenderOneOf
				positionalConditions={[
					bookingTgids.length === 1,
					bookingTgids.length > 1,
				]}
			>
				<ItinerarySwipeSheet
					isOpen={isOpen}
					id={id}
					imageUrl={imageUrl}
					tourName={name}
					seatNumbers={seatNumbers}
					isCombo={isCombo}
					closeSwipeSheet={closeSwipeSheet}
				/>
				<CartOrderDetailsSwipeSheet
					baseTgid={id}
					isOpen={isOpen}
					closeSwipeSheet={closeSwipeSheet}
					disableDelete
					isBillableCurrencyBannerVisible
					isTotalPayableSticky
				/>
			</RenderOneOf>
			<Conditional if={!!paymentButton}>
				<FixedContainer $isKeyBoardOpen={isKeyBoardOpen}>
					<Conditional if={!!priceSavedAsString && !isOutOfView}>
						<DiscountBlockWithTransition
							priceSavedAsString={priceSavedAsString}
						/>
					</Conditional>
					<ButtonContainer className='checkout-confirm-container'>
						<PriceDetailWithTransition
							onClick={openSwipeSheet}
							priceAsString={priceAsString}
						/>
						{paymentButton}
					</ButtonContainer>
				</FixedContainer>
			</Conditional>
		</>
	);
};
