import type { ReactElement, ReactNode } from 'react';
import { useMemo, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import Image from 'next/image';
import cookie from 'nookies';
// eslint-disable-next-line no-restricted-imports
import styled from 'styled-components';

import Conditional from 'Components/common/conditional';
import { GooglePayButtonWrapper } from 'Components/common/googlePayButton';
import RenderOneOf from 'Components/common/renderOneOf';
import { CheckoutLikelyToSellBooster } from 'Components/common/scarcityBoosters/CheckoutLikelyToSellBooster';
import { CheckoutTicketsLeftBooster } from 'Components/common/scarcityBoosters/CheckoutTicketsLeftBooster';
import { useBookingCardCheckoutContext } from 'Components/desktop/bookingItineraryCard/hooks/useBookingCardCheckoutContext';
import { useBreakupContext } from 'Components/desktop/bookingItineraryCard/hooks/useBreakupContext';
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
import { getVendorIdsForTours } from 'Utils/bookingUtils';
import { getABTestingVariantBySandboxId } from 'Utils/experiments/experimentUtils';
import {
	getBookingTgids,
	getPricing,
	getSandboxID,
	getSelectedDate,
} from 'Utils/stateUtils';

import { COOKIE } from 'Constants/constants';
import { EXPERIMENT_NAMES, VARIANTS } from 'Constants/experiments';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';

import { DiscountBlockWithTransition } from './components/discountBlock';
import { ItineraryDetails } from './components/itineraryDetails';
import { PriceDetailWithTransition } from './components/priceDetail';
import { ItinerarySwipeSheet } from './components/swipesheet';
import { VendorDetailSwipeSheet } from './components/swipesheet/vendorDetail';

const NAVBAR_HEIGHT = 56;

const Cover = styled.div`
	width: 100%;
	position: relative;
	top: -${NAVBAR_HEIGHT}px;
	margin-bottom: -${NAVBAR_HEIGHT}px;
	padding: 1rem;
	padding-top: ${NAVBAR_HEIGHT}px;

	&:has([data-css-override='vendor-detail']) {
		padding-bottom: 0.75rem;
	}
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
	shouldTrackHomeCurrencyExperiment?: boolean;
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
	shouldTrackHomeCurrencyExperiment,
	isReserveNowPayLaterSelected,
	isReserveNowPayLaterDisabled,
}: BookingItineraryCardPropsType) => {
	const { isAddOnFlow, getBookingCardInfo, priceSavedAsString, booking } =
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
	const paymentButton = renderPaymentButton();
	const { bookingTgids } = useSelector(state => ({
		bookingTgids: getBookingTgids(state),
	}));
	const [isVendorSwipeSheetOpen, setIsVendorSwipeSheetOpen] = useState(false);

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

	const { pricing, selectedDate, hsid } = useSelector(state => {
		return {
			hsid: getSandboxID(state),
			pricing: getPricing(state, id) ?? {},
			selectedDate: getSelectedDate(state, id),
		};
	});

	const usingScarcityBoosters =
		getABTestingVariantBySandboxId(
			EXPERIMENT_NAMES.SCARCITY_BOOSTERS,
			hsid,
			true,
		) === VARIANTS.SHOW_SCARCITY_BOOSTERS &&
		shouldTriggerScarcityBoosterExperiment({ pricing, selectedDate });

	const vendorIds = getVendorIdsForTours(isCombo, pricing, booking);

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
					showClubbedItinerary
					shouldTrackHomeCurrencyExperiment={
						shouldTrackHomeCurrencyExperiment
					}
					vendorIds={vendorIds}
					openVendorSwipesheet={() => {
						trackEvent({
							eventName: 'SP Details Swipesheet Opened',
						});
						setIsVendorSwipeSheetOpen(true);
					}}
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
					shouldTrackHomeCurrencyExperiment={
						shouldTrackHomeCurrencyExperiment
					}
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
					shouldTrackHomeCurrencyExperiment={
						shouldTrackHomeCurrencyExperiment
					}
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
						shouldShowTicketsRemainingBooster,
						currentTimeslotHasLikelyToSellOutBooster,
						true,
					]}
					noDefault
				>
					<CheckoutTicketsLeftBooster ticketCount={remaining} />
					<CheckoutLikelyToSellBooster />
					{null}
				</RenderOneOf>
			</Conditional>
			<VendorDetailSwipeSheet
				onClose={() => {
					trackEvent({
						eventName: 'SP Details Swipesheet Closed',
					});
					setIsVendorSwipeSheetOpen(false);
				}}
				vendorIds={vendorIds}
				isOpen={isVendorSwipeSheetOpen}
			/>
		</>
	);
};
