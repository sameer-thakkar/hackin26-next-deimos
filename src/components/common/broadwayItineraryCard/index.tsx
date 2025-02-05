import React from 'react';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';

import { COLORS } from '@headout/fresh-aer';

import type { BroadwayItineraryCardProps } from 'Components/common/broadwayItineraryCard/interface';
import {
	DashedBorder,
	DisclaimerBoxDetail,
	EditLink,
	Ellipse,
	ItineraryCard,
	ItineraryCardBody,
	ItineraryCardHeading,
	ItineraryDetail,
	ItineraryDetailWrapper,
	ItineraryDisclaimer,
	PayableWrapper,
	PriceBreakupWrapper,
	SeatBoxWrapper,
	SeatDetailsContainer,
	SeatMapContainer,
	SeatsContainer,
	TicketTearPoint,
} from 'Components/common/broadwayItineraryCard/style';
import Conditional from 'Components/common/conditional';
import { BroadwayMinimap } from 'Components/mobile/broadway/broadwayMinimap';

import {
	CalendarIcon,
	ChairIcon,
	ClockIcon,
	TickIcon,
	UserIcon,
} from 'Assets/svg/bookingPage';

import {
	getBroadwaySeatVariantName,
	getBroadwayVariantPrice,
	getDefaultPaxType,
	mapBroadwayInboundSectionName,
	mapBroadwayInboundSectionToDisplayName,
} from 'Utils/bookingFlowUtils';
import {
	getSelectedNumberFromMap,
	getSelectSlotDateTimeString,
} from 'Utils/bookingUtils';
import { getHumanReadableTime } from 'Utils/dateUtils';
import PlatformUtils from 'Utils/platformUtils';
import { getBooking, getPricing, getProduct } from 'Utils/stateUtils';

import { strings } from 'Constants/strings';

export const BookingItineraryCard = ({
	id,
	editClickHandler,
	ctaSection = null,
	disclaimerText = null,
	disclaimerHeading = null,
	displayBorder = false,
	seatNumbers = null,
	customDisclaimerHeadingFontStyling = null,
	addPadding = false,
	seatsObject,
	svgData,
	isMinimapExperiment = false,
}: BroadwayItineraryCardProps) => {
	const router = useRouter();
	const lang = (router.query.lang || 'en') as string;
	const { product, pricing, booking } = useSelector(state => ({
		product: getProduct(state, id),
		pricing: getPricing(state, id),
		booking: getBooking(state, id),
	}));
	const { name: productName } = product;
	const {
		selectedDate,
		selectedTime,
		selectedTourId,
		selectedVariantId,
		selectionMap,
	} = booking;
	const numPax = getSelectedNumberFromMap(
		getDefaultPaxType(pricing),
		selectionMap,
	);
	const reservedSectionName = mapBroadwayInboundSectionToDisplayName(
		mapBroadwayInboundSectionName(seatsObject?.[0]?.section ?? ''),
	);
	const seatNumbersArr = seatNumbers?.trim().split(', ');
	const isSingleTicket = seatNumbersArr?.length === 1;
	const showPax =
		!!selectionMap &&
		Object.values(selectionMap)?.some(paxNum => Number(paxNum) > 0);
	const paxCount =
		(showPax &&
			`${numPax} ${numPax === 1 ? strings.TICKET : strings.TICKETS}`) ||
		'-';
	const dateString = selectedDate
		? getSelectSlotDateTimeString(booking, pricing, lang, false)
		: '-';
	const timeString = selectedTime ? getHumanReadableTime(selectedTime) : '-';
	const seatVariantName = selectedTourId
		? getBroadwaySeatVariantName({
				product,
				selectedVariantId,
		  })
		: '-';
	const variantPrice = selectedVariantId
		? getBroadwayVariantPrice({
				booking,
				pricing,
				lang,
		  })
		: 0;

	return (
		<ItineraryCard
			$displayBorder={displayBorder}
			$addPadding={addPadding}
			$isMinimapExperiment={isMinimapExperiment}
		>
			<ItineraryCardHeading>{productName}</ItineraryCardHeading>
			<ItineraryCardBody $isMinimapExperiment={isMinimapExperiment}>
				<div className='itinerary-details-wrapper'>
					<ItineraryDetail $isMinimapExperiment={isMinimapExperiment}>
						<ItineraryDetailWrapper
							$isMinimapExperiment={isMinimapExperiment}
						>
							<CalendarIcon color={COLORS.GRAY.G2} />
							<div className='details'>{dateString}</div>
						</ItineraryDetailWrapper>

						<Conditional
							if={selectedDate && editClickHandler?.date}
						>
							<EditLink
								onClick={editClickHandler?.date}
								aria-label={strings.CMN_EDIT}
								title='Edit date'
								role='button'
							>
								{strings.CMN_EDIT}
							</EditLink>
						</Conditional>
					</ItineraryDetail>
					<ItineraryDetail $isMinimapExperiment={isMinimapExperiment}>
						<ItineraryDetailWrapper
							$isMinimapExperiment={isMinimapExperiment}
						>
							<ClockIcon />
							<div className='details'>{timeString}</div>
						</ItineraryDetailWrapper>
						<Conditional
							if={selectedTime && editClickHandler?.time}
						>
							<EditLink
								onClick={editClickHandler?.time}
								aria-label={strings.CMN_EDIT}
								title='Edit time'
								role='button'
							>
								{strings.CMN_EDIT}
							</EditLink>
						</Conditional>
					</ItineraryDetail>
				</div>
				<ItineraryDetail $isMinimapExperiment={isMinimapExperiment}>
					<ItineraryDetailWrapper
						$isMinimapExperiment={isMinimapExperiment}
					>
						<UserIcon />
						<div className='details'>{paxCount}</div>
					</ItineraryDetailWrapper>
					<Conditional if={showPax && editClickHandler?.pax}>
						<EditLink
							onClick={editClickHandler?.pax}
							aria-label={strings.CMN_EDIT}
							title='Edit pax'
							role='button'
						>
							{strings.CMN_EDIT}
						</EditLink>
					</Conditional>
				</ItineraryDetail>
				<Conditional if={!seatNumbers}>
					<ItineraryDetail
						$isLast
						$displayBorder={displayBorder}
						$isMinimapExperiment={isMinimapExperiment}
					>
						<ItineraryDetailWrapper
							$isMinimapExperiment={isMinimapExperiment}
						>
							<ChairIcon />
							<div className='details'>{seatVariantName}</div>
						</ItineraryDetailWrapper>
						<Conditional
							if={selectedTourId && editClickHandler?.variant}
						>
							<EditLink
								onClick={editClickHandler?.variant}
								aria-label={strings.CMN_EDIT}
								title='Edit seat'
								role='button'
							>
								{strings.CMN_EDIT}
							</EditLink>
						</Conditional>
					</ItineraryDetail>
				</Conditional>

				<Conditional if={seatNumbers && !isMinimapExperiment}>
					<SeatDetailsContainer>
						<SeatBoxWrapper $paddingBottom={'0.2rem'}>
							<div className='seatbox-section-title'>
								{strings.SECTION}
							</div>
							<div className='seat-variant'>
								{reservedSectionName}
							</div>
						</SeatBoxWrapper>

						<TicketTearPoint>
							<Ellipse $left='-0.8rem' />
							<DashedBorder />
							<Ellipse $right='-0.8rem' />
						</TicketTearPoint>

						<SeatBoxWrapper>
							<div className='seatbox-section-title'>
								{strings.BROADWAY_SELECT.YOUR_SEATS}
							</div>
							<div className='seat-number'>{seatNumbers}</div>

							<div className='seatbox-disclaimer'>
								{isSingleTicket
									? strings.SELECTION_LABEL_SINGULAR
									: strings.SELECTION_LABEL}
							</div>
						</SeatBoxWrapper>
					</SeatDetailsContainer>
				</Conditional>

				<Conditional if={seatNumbers && isMinimapExperiment}>
					<SeatMapContainer>
						<BroadwayMinimap
							selectedTourId={selectedTourId}
							svgData={svgData as string}
							isSoldOut={false}
							isInBookingItineraryCard
						/>
						<SeatsContainer>
							<div className='seat-numbers'>{seatNumbers}</div>
							<div className='tour-name'>{seatVariantName}</div>
							<div className='helper-text'>
								{strings.BEST_SEATS}
							</div>
						</SeatsContainer>
					</SeatMapContainer>
				</Conditional>

				<Conditional if={disclaimerText || disclaimerHeading}>
					<ItineraryDisclaimer $displayBorder={displayBorder}>
						<Conditional if={disclaimerHeading}>
							<DisclaimerBoxDetail
								customDisclaimerHeadingFontStyling={
									customDisclaimerHeadingFontStyling
								}
							>
								<TickIcon />
								<div>{disclaimerHeading}</div>
							</DisclaimerBoxDetail>
						</Conditional>
						<Conditional if={disclaimerText}>
							<DisclaimerBoxDetail>
								<p className='block'>{disclaimerText}</p>
							</DisclaimerBoxDetail>
						</Conditional>
					</ItineraryDisclaimer>
				</Conditional>
				<Conditional
					if={!isMinimapExperiment || PlatformUtils.isDesktop()}
				>
					<PriceBreakupWrapper>
						<PayableWrapper>
							<div>{strings.CP_TOTAL_PAYABLE}</div>
							<div>{variantPrice}</div>
						</PayableWrapper>
					</PriceBreakupWrapper>
				</Conditional>

				{ctaSection}
			</ItineraryCardBody>
		</ItineraryCard>
	);
};
