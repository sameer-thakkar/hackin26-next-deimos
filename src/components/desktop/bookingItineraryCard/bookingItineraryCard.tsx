import { useRef } from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import { Box } from '@headout/eevee';

import Conditional from 'Components/common/conditional';
import { HOPromiseCard } from 'Components/common/hoPromiseCard';
import RenderOneOf from 'Components/common/renderOneOf';
import CheckoutGuideTipNudge from 'Components/common/scarcityBoosters/CheckoutGuideTipNudge';
import { CheckoutLikelyToSellBooster } from 'Components/common/scarcityBoosters/CheckoutLikelyToSellBooster';
import { CheckoutTicketsLeftBooster } from 'Components/common/scarcityBoosters/CheckoutTicketsLeftBooster';
import { usePromoContext } from 'Components/mobile/bookingItineraryCard/hooks/usePromoContext';

import { useAppSelector } from 'Hooks/useAppSelector';
import {
	shouldTriggerScarcityBoosterExperiment,
	useScarcityBoosters,
} from 'Hooks/useScarcityBoosters';
import {
	isComboVariant,
	isExternalSeatmapProduct,
} from 'Utils/bookingFlowUtils';
import { getABTestingVariantBySandboxId } from 'Utils/experiments/experimentUtils';
import { getSandboxID, getSelectedDate } from 'Utils/stateUtils';
import { isFreeGuidedTour } from 'Utils/tourUtils';
import { validateAllSelections } from 'Utils/validationUtils';

import type { TPaymentMethod } from 'Constants/constants';
import { BOOKING_FLOW_TYPE } from 'Constants/constants';
import { EXPERIMENT_NAMES, VARIANTS } from 'Constants/experiments';

import colors from 'Static/typography/colors';

import { AirportTransferSelectionInfo } from './components/airportTransferSelectionInfo';
import { Banner } from './components/banner';
import { Cashback } from './components/cashback';
import ComboDiscountingBanner from './components/comboDiscountingBanner';
import { ComboSelection } from './components/comboSelection';
import { Discount } from './components/discount';
import { PaxDetail } from './components/paxDetail';
import { Selection } from './components/selection';
import { Summary } from './components/summary';
import { useBookingCardCheckoutContext } from './hooks/useBookingCardCheckoutContext';
import { useDiscountContext } from './hooks/useDiscountContext';
import type { BannerVariant, SummaryVariant } from './types';

type BookingItineraryCardPropsType = {
	productTags?: any;
	onBookNowClick: () => void;
	bookingStatus: string;
	bookButtonText: string;
	paymentMethod?: TPaymentMethod;
	minNumberofPax?: number;
	seatNumbers?: string[];
	isOnSelectPage?: boolean;
	scrollToTour?: (index: number) => void;
	unchosenTourDateIndexes?: number[];
	clickToActionLoadingState?: boolean;
	validateBookingRequest?: () => { isValid: boolean; error: any } | undefined;
	getBookingRequest?: () => any;
	paypalOnClick?: (
		position: string,
		applePaySession?: any,
	) => Promise<unknown> | undefined;
	onPaymentCapture?: () => void;
	id: string;
	bannerVariant?: BannerVariant;
	summaryVariant?: SummaryVariant;
	showDefaultVariantWhenNoSelection?: boolean;
	onEditButtonClick?: (index: number) => void;
	isEditButtonHyperLink?: boolean;
	shouldSkipFetchBreakup?: boolean;
	showComboDiscountApplicationBanner?: boolean;
	isReserveNowPayLaterSelected?: boolean;
	isPaymentPage?: boolean;
	shouldRedirectToRetryPage?: boolean;
	resetBookingResponseOnError?: boolean;
};

type TBookingItineraryCard =
	| (BookingItineraryCardPropsType & {
			isRetryFlow: true;
			onCancelBooking: () => void;
	  })
	| (BookingItineraryCardPropsType & {
			isRetryFlow?: false;
			onCancelBooking?: never;
	  });

const BookingItineraryCardContainer = styled.div`
	position: relative;
	background: #fff;
	border: 1px solid ${colors.GREY_DS.G6};
	border-radius: 12px;
	display: flex;
	flex-direction: column;
	z-index: 1;
`;

const StickyContainer = styled.div`
	position: sticky;
	top: 6.125rem;
	width: 100%;
	flex: none;
	z-index: 5;
`;

export const BookingItineraryCard = ({
	id,
	seatNumbers,
	onBookNowClick,
	bookButtonText,
	paymentMethod,
	minNumberofPax,
	productTags,
	isOnSelectPage = false,
	scrollToTour,
	unchosenTourDateIndexes,
	clickToActionLoadingState = false,
	validateBookingRequest,
	getBookingRequest,
	paypalOnClick,
	onPaymentCapture,
	bannerVariant,
	summaryVariant,
	showDefaultVariantWhenNoSelection = false,
	isEditButtonHyperLink = true,
	shouldSkipFetchBreakup = false,
	showComboDiscountApplicationBanner = false,
	isReserveNowPayLaterSelected,
	isRetryFlow,
	onCancelBooking,
	isPaymentPage,
	shouldRedirectToRetryPage,
	resetBookingResponseOnError,
}: TBookingItineraryCard) => {
	const { booking, pricing, product, priceSavedAsString } =
		useBookingCardCheckoutContext({ id });

	const { flowType, livePricingSupported } = product;

	const isCombo = isComboVariant(pricing, booking.selectedVariantId);
	const { hasFeeDiscountSection } = useDiscountContext({ id });
	const areSelectionValidated = validateAllSelections({ booking, pricing });

	const hidePricingBlock =
		isCombo && isOnSelectPage && unchosenTourDateIndexes?.length !== 0;

	usePromoContext({
		isCombo,
		id,
		shouldSkipFetchBreakup,
	});

	const iternaryCardContainerRef = useRef<HTMLDivElement | null>(null);

	const isPrivateAirportTransferFlow =
		flowType === BOOKING_FLOW_TYPE.PRIVATE_AIRPORT_TRANSFER;

	const {
		currentTimeslotHasLikelyToSellOutBooster,
		currentTimeslotTicketsRemaining: {
			shouldShowTicketsRemainingBooster,
			remaining,
			shouldShowTicketsRemainingBoosterForAnyIndividualPaxGroup,
		},
	} = useScarcityBoosters();

	const { hsid, selectedDate } = useAppSelector(state => ({
		hsid: getSandboxID(state),
		selectedDate: getSelectedDate(state, id),
	}));

	const isFGT = isFreeGuidedTour(id, booking?.selectedTourId); // get value from booking.selectedTourId

	const usingScarcityBoosters =
		isFGT ||
		(getABTestingVariantBySandboxId(
			EXPERIMENT_NAMES.SCARCITY_BOOSTERS,
			hsid,
			true,
		) === VARIANTS.SHOW_SCARCITY_BOOSTERS &&
			shouldTriggerScarcityBoosterExperiment({ pricing, selectedDate }));

	return (
		<StickyContainer>
			<BookingItineraryCardContainer ref={iternaryCardContainerRef}>
				<Banner
					id={id}
					itineraryCardContainerRef={iternaryCardContainerRef}
					hideDiscountSection={hidePricingBlock}
					variant={bannerVariant}
				/>
				<RenderOneOf
					positionalConditions={[
						isCombo,
						!isCombo && !isPrivateAirportTransferFlow,
						isPrivateAirportTransferFlow,
					]}
					noDefault
				>
					<ComboSelection
						isOnSelectPage={isOnSelectPage}
						scrollToTour={scrollToTour}
						id={id}
						isOnRetryPage={isRetryFlow}
						isPaymentPage={isPaymentPage}
						hasDiscountSection={
							!!(priceSavedAsString && !hidePricingBlock)
						}
					/>
					<>
						<Selection
							id={id}
							seatNumbers={seatNumbers}
							showDefaultVariantWhenNoSelection={
								showDefaultVariantWhenNoSelection
							}
							isEditButtonHyperLink={isEditButtonHyperLink}
							shouldShowEditLink={!isRetryFlow && !isPaymentPage}
							isOnSelectPage={isOnSelectPage}
							isPayNowPage={isPaymentPage}
						/>
						<Conditional
							if={
								(areSelectionValidated ||
									isExternalSeatmapProduct(product)) &&
								summaryVariant !== 'onlyPrice' &&
								!isPaymentPage
							}
						>
							<PaxDetail
								id={id}
								seatNumbers={seatNumbers}
								showTourIdBasedBreakup={false}
							/>
						</Conditional>
					</>

					<AirportTransferSelectionInfo />
				</RenderOneOf>
				<Conditional
					if={
						hasFeeDiscountSection &&
						!hidePricingBlock &&
						summaryVariant !== 'onlyPrice'
					}
				>
					<Discount id={id} />
				</Conditional>

				<Summary
					id={id}
					hidePricingBlock={hidePricingBlock}
					hasFeeDiscountSection={hasFeeDiscountSection}
					onBookNowClick={onBookNowClick}
					bookButtonText={bookButtonText}
					paymentMethod={paymentMethod}
					isCombo={isCombo}
					minNumberofPax={minNumberofPax as number}
					productTags={productTags}
					isOnSelectPage={isOnSelectPage}
					livePricingSupported={livePricingSupported}
					clickToActionLoadingState={clickToActionLoadingState}
					validateBookingRequest={validateBookingRequest}
					getBookingRequest={getBookingRequest}
					paypalOnClick={paypalOnClick}
					onPaymentCapture={onPaymentCapture}
					variant={summaryVariant}
					isReserveNowPayLaterSelected={isReserveNowPayLaterSelected}
					isRetryFlow={isRetryFlow}
					onCancelBooking={onCancelBooking}
					isPaymentPage={isPaymentPage}
					shouldRedirectToRetryPage={shouldRedirectToRetryPage}
					resetBookingResponseOnError={resetBookingResponseOnError}
				/>
			</BookingItineraryCardContainer>
			<Conditional if={!isOnSelectPage}>
				<Cashback seatNumbers={seatNumbers} id={id} />
			</Conditional>
			<Conditional if={showComboDiscountApplicationBanner}>
				<ComboDiscountingBanner id={id} showBanner={hidePricingBlock} />
			</Conditional>
			<Conditional if={usingScarcityBoosters}>
				<RenderOneOf
					positionalConditions={[
						isFGT,
						shouldShowTicketsRemainingBooster ||
							shouldShowTicketsRemainingBoosterForAnyIndividualPaxGroup,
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
			<Conditional if={isOnSelectPage}>
				<Box marginTop='space.16'>
					<HOPromiseCard />
				</Box>
			</Conditional>
		</StickyContainer>
	);
};
