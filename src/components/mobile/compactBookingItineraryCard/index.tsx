import type { ReactElement, ReactNode } from 'react';
import { useMemo, useRef } from 'react';
import { useSelector } from 'react-redux';
import Image from 'next/image';
import cookie from 'nookies';
import { CurrencyDecisionSource } from 'src/types/booking';
// eslint-disable-next-line no-restricted-imports
import styled from 'styled-components';

import Conditional from 'Components/common/conditional';
import { GooglePayButtonWrapper } from 'Components/common/googlePayButton';
import RenderOneOf from 'Components/common/renderOneOf';
import CheckoutGuideTipNudge from 'Components/common/scarcityBoosters/CheckoutGuideTipNudge';
import { CheckoutLikelyToSellBooster } from 'Components/common/scarcityBoosters/CheckoutLikelyToSellBooster';
import { CheckoutTicketsLeftBooster } from 'Components/common/scarcityBoosters/CheckoutTicketsLeftBooster';
import { useBookingCardCheckoutContext } from 'Components/desktop/bookingItineraryCard/hooks/useBookingCardCheckoutContext';
import { useBreakupContext } from 'Components/desktop/bookingItineraryCard/hooks/useBreakupContext';
import { useCardCurrencyCharge } from 'Components/desktop/bookingItineraryCard/hooks/useCardCurrencyCharge';
import { Navbar } from 'Components/mobile/bookingItineraryCard/components/navbar';
import { CartOrderDetailsSwipeSheet } from 'Components/mobile/crossSell/orderDetails';

import { useBackButtonSwipeSheet } from 'Hooks/useBackAddressableSheet';
import { useHasScrolled } from 'Hooks/useHasScrolled';
import useOnScreen from 'Hooks/useOnScreen';
import {
	shouldTriggerScarcityBoosterExperiment,
	useScarcityBoosters,
} from 'Hooks/useScarcityBoosters';
import { trackEvent } from 'Utils/analytics';
import { getCurrencyDecisionSource } from 'Utils/breakupUtils';
import { getABTestingVariantBySandboxId } from 'Utils/experiments/experimentUtils';
import {
	getBooking,
	getBookingTgids,
	getBreakup,
	getPricing,
	getSandboxID,
	getSelectedDate,
} from 'Utils/stateUtils';
import { isFreeGuidedTour } from 'Utils/tourUtils';

import { COOKIE } from 'Constants/constants';
import { EXPERIMENT_NAMES, VARIANTS } from 'Constants/experiments';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';

import { CardCurrencyChangeInfo } from './components/CardCurrencyChangeInfo';
import { DiscountBlockWithTransition } from './components/discountBlock';
import { ItineraryDetails } from './components/itineraryDetails';
import { PriceDetailWithTransition } from './components/priceDetail';
import { ItinerarySwipeSheet } from './components/swipesheet';

const NAVBAR_HEIGHT = 56;

const Cover = styled.div`
	width: 100%;
	position: relative;
	top: -${NAVBAR_HEIGHT}px;
	margin-bottom: -${NAVBAR_HEIGHT}px;
	padding: 1rem;
	padding-top: ${NAVBAR_HEIGHT}px;
`;

const StyledImage = styled(Image)`
	object-fit: cover;
	position: absolute;
	inset: 0 auto auto 0;
	width: 100%;
	height: 100%;
	z-index: 0;
`;

const GradientOverlay = styled.div`
	position: absolute;
	inset: 0;
	background: linear-gradient(
		180deg,
		rgba(17, 17, 17, 0.75) 0%,
		rgba(0, 0, 0, 0) 25%,
		rgba(0, 0, 0, 0) 50%,
		rgba(0, 0, 0, 0) 75%,
		rgba(17, 17, 17, 1) 100%
	);
	z-index: 1;

	&::after {
		content: '';
		position: absolute;
		inset: 0;
		background: rgba(0, 0, 0, 0.3);
	}
`;

const FallbackBackground = styled(Cover)`
	background-color: ${colors.BRAND_COLORS.SLATE_BLACK};
	position: relative;
`;

const ButtonContainer = styled.div`
	background: ${colors.WHITE};
	padding: 0.75rem 1rem 1rem;
	box-shadow: 0px -4px 12px 0px rgba(0, 0, 0, 0.08);
	display: flex;
	gap: 24px;
	align-items: center;

	${GooglePayButtonWrapper} {
		.gpay-card-info-container {
			min-width: revert;
		}

		height: 2.5rem;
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
	isReserveNowPayLaterSelected?: boolean;
	isReserveNowPayLaterDisabled?: boolean;
};

export const BookingItineraryCard = ({
	id,
	seatNumbers,
	isCombo,
	renderPaymentButton,
	isKeyBoardOpen,
	showTimerStrip,
	renderCheckoutTimeRemaining,
	isReserveNowPayLaterSelected,
	isReserveNowPayLaterDisabled,
}: BookingItineraryCardPropsType) => {
	const {
		isAddOnFlow,
		isCrossSellFlow,
		getBookingCardInfo,
		priceSavedAsString,
	} = useBookingCardCheckoutContext({ seatNumbers, id });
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
	const currencyDecisionSource = useSelector((state: any) =>
		getCurrencyDecisionSource(getBreakup(state)),
	);
	const isCurrencyDecisionSourceCardCountry =
		currencyDecisionSource ===
		CurrencyDecisionSource.USER_PAYMENT_CARD_COUNTRY;

	const { isCardCurrencyChargeExperimentTreatment } = useCardCurrencyCharge({
		hasFeeDiscountSection: !!priceSavedAsString,
	});

	const { imageUrl, name } = getBookingCardInfo();
	const paymentButton = renderPaymentButton();
	const { bookingTgids } = useSelector(state => ({
		bookingTgids: getBookingTgids(state),
	}));

	const commonAnalyticsProperties = useMemo(() => {
		const cookies = cookie.get();
		const hsid = cookies[COOKIE.SANDBOX_ID];

		const experimentName = isAddOnFlow
			? EXPERIMENT_NAMES.ADD_ON_EXPERIMENT
			: EXPERIMENT_NAMES.CROSS_SELL_EXPERIMENT;

		const experimentVariant = getABTestingVariantBySandboxId(
			experimentName,
			hsid,
			true,
		);

		return {
			'Experiment Name': experimentName,
			'Experiment Variant': experimentVariant,
			'Number of TGIDs in Cart': bookingTgids?.length,
		};
	}, [bookingTgids?.length, isAddOnFlow]);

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

	const ImageCover = ({ children }: { children: ReactNode }) => (
		<Cover ref={wrapperRef}>
			<StyledImage src={imageUrl} alt={`${name} banner`} layout='fill' />
			<GradientOverlay />
			{children}
		</Cover>
	);
	const BackgroundImage = ({ children }: { children: ReactNode }) => (
		<FallbackBackground ref={wrapperRef}>{children}</FallbackBackground>
	);

	const Wrapper = useMemo(
		() => (imageUrl ? ImageCover : BackgroundImage),
		[imageUrl],
	);

	const {
		currentTimeslotHasLikelyToSellOutBooster,
		currentTimeslotTicketsRemaining: {
			shouldShowTicketsRemainingBooster,
			remaining,
		},
	} = useScarcityBoosters();

	const { pricing, selectedDate, hsid, booking } = useSelector(state => {
		return {
			hsid: getSandboxID(state),
			booking: getBooking(state, id) ?? {},
			pricing: getPricing(state, id) ?? {},
			selectedDate: getSelectedDate(state, id),
		};
	});

	const isFGT = isFreeGuidedTour(String(id), booking?.selectedTourId);

	const usingScarcityBoosters =
		isFGT ||
		(getABTestingVariantBySandboxId(
			EXPERIMENT_NAMES.SCARCITY_BOOSTERS,
			hsid,
			true,
		) === VARIANTS.SHOW_SCARCITY_BOOSTERS &&
			shouldTriggerScarcityBoosterExperiment({ pricing, selectedDate }));

	return (
		<>
			<Navbar
				id={id}
				isTransparent={!hasScrolled}
				title={strings.MWEB_CHECKOUT_PAGE.REVIEW_AND_PAY}
			/>
			<Wrapper>
				<ItineraryDetails
					tourName={name}
					id={id}
					seatNumbers={seatNumbers}
					isCombo={isCombo}
					priceAsString={priceAsString}
					isSwipeSheetOpen={isOpen}
					openDetailsSwipeSheet={openSwipeSheet}
					showClubbedItinerary={isAddOnFlow || isCrossSellFlow}
					isReserveNowPayLaterSelected={isReserveNowPayLaterSelected}
					isReserveNowPayLaterDisabled={isReserveNowPayLaterDisabled}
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
					bookingTgids.length === 1 ||
						(!isAddOnFlow && !isCrossSellFlow),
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
					isReserveNowPayLaterDisabled={isReserveNowPayLaterDisabled}
					isReserveNowPayLaterSelected={isReserveNowPayLaterSelected}
				/>
				<CartOrderDetailsSwipeSheet
					baseTgid={id}
					isOpen={isOpen}
					closeSwipeSheet={closeSwipeSheet}
					disableDelete
					isBillableCurrencyBannerVisible
					isTotalPayableSticky
					isAddOnFlow={Boolean(isAddOnFlow)}
				/>
			</RenderOneOf>
			<Conditional if={!!paymentButton}>
				<FixedContainer $isKeyBoardOpen={isKeyBoardOpen}>
					<RenderOneOf
						positionalConditions={[
							isCurrencyDecisionSourceCardCountry &&
								isCardCurrencyChargeExperimentTreatment,
							!!priceSavedAsString &&
								!isOutOfView &&
								!isCurrencyDecisionSourceCardCountry,
						]}
						noDefault
					>
						<CardCurrencyChangeInfo
							openSwipeSheet={() => openSwipeSheet('bottom')}
						/>
						<DiscountBlockWithTransition
							priceSavedAsString={priceSavedAsString}
						/>
					</RenderOneOf>

					<ButtonContainer className='checkout-confirm-container'>
						<PriceDetailWithTransition
							onClick={openSwipeSheet}
							priceAsString={priceAsString}
							isReserveNowPayLaterSelected={
								isReserveNowPayLaterSelected
							}
						/>
						{paymentButton}
					</ButtonContainer>
				</FixedContainer>
			</Conditional>
			<Conditional if={usingScarcityBoosters}>
				<RenderOneOf
					positionalConditions={[
						isFGT,
						shouldShowTicketsRemainingBooster,
						currentTimeslotHasLikelyToSellOutBooster,
						true,
					]}
					noDefault
				>
					<CheckoutGuideTipNudge />
					<CheckoutTicketsLeftBooster ticketCount={remaining} />
					<CheckoutLikelyToSellBooster />
					{null}
				</RenderOneOf>
			</Conditional>
		</>
	);
};
