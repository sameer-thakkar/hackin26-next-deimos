import React from 'react';
import { connect } from 'react-redux';
import Router, { withRouter } from 'next/router';
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import Conditional from 'Components/common/conditional';

import {
	CalendarIcon,
	ChairIcon,
	ClockIcon,
	TickIcon,
	UserIcon,
} from 'Assets/svg/bookingPage';

import { getDefaultPaxType } from 'Utils/bookingFlowUtils';
import {
	getSelectedNumberFromMap,
	getSelectSlotDateTimeString,
} from 'Utils/bookingUtils';
import { getLocalisedPrice } from 'Utils/currencyUtils';
import { getHumanReadableTime } from 'Utils/dateUtils';
import { mapDispatchToProps, mapStateToProps } from 'Utils/mappedProps';
import { getListingPriceFromPriceProfile } from 'Utils/pricingUtils';
import { getRemValuesForStyling } from 'Utils/stylingUtils';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const BookingBox = styled.div<{
	$displayBorder?: boolean;
	$addPadding?: boolean;
	isDesktop?: boolean;
}>`
	position: sticky;
	top: 10rem;
	${({ $displayBorder }) =>
		$displayBorder && `border: 1px solid ${colors.GREY.DA};`}
	border-radius: 8px;
	${({ $addPadding, isDesktop }) =>
		$addPadding
			? getRemValuesForStyling({ padding: 24 }, isDesktop)
			: getRemValuesForStyling({ padding: 20 }, isDesktop)}
`;

const BookingBoxHeading = styled.h3<{
	customDisclaimerHeadingFontStyling?: string;
}>`
	${({ customDisclaimerHeadingFontStyling }) =>
		customDisclaimerHeadingFontStyling
			? customDisclaimerHeadingFontStyling
			: `${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};`}
`;

const BookingBoxDetails = styled.div<{ isDesktop?: boolean }>`
	display: flex;
	flex-direction: column;
	padding: ${({ isDesktop }) => (isDesktop ? '3rem 0 0' : '1.6rem 0 0')};
	${({ isDesktop }) =>
		getRemValuesForStyling(
			{
				'padding-top': isDesktop ? 24 : 16,
			},
			isDesktop,
		)}
`;

const BoxDetail = styled.p<{
	isDesktop?: boolean;
	isLast?: boolean;
	$displayBorder?: boolean;
}>`
	display: flex !important;
	align-items: center;
	justify-content: space-between;
	${({ isDesktop, isLast, $displayBorder }) =>
		isDesktop
			? `${getFontDetailsByLabel(
					TYPE_LABELS.UI_LABEL_MEDIUM,
			  )};${getRemValuesForStyling(
					{
						'margin-bottom': isLast
							? $displayBorder
								? 16
								: 12
							: 12,
					},
					true,
			  )}`
			: `${getFontDetailsByLabel(
					TYPE_LABELS.PARAGRAPH_MEDIUM,
			  )}};${getRemValuesForStyling({ 'margin-bottom': 12 })}`}
`;

const IconTextWrapper = styled.div`
	display: flex;
	align-items: center;

	svg {
		margin-right: 8px;
	}

	p {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_MEDIUM)}
	}
`;

const BookingBoxDisclaimer = styled.div<{
	isDesktop?: boolean;
	$displayBorder?: boolean;
}>`
	${({ isDesktop, $displayBorder }) =>
		getRemValuesForStyling(
			{
				'padding-top': $displayBorder ? 16 : 12,
				'padding-bottom': $displayBorder ? 16 : 12,
				'padding-left': 16,
				'padding-right': 16,
				'margin-bottom': 12,
			},
			isDesktop,
		)}
	background-color: ${colors.GREY.F8};
	border-radius: 1.2rem;
`;

const SeatDetailsContainer = styled.div`
	display: flex;
	flex-direction: column;
	margin-bottom: 1.2rem;
	position: relative;
`;

const TicketTearPoint = styled.div`
	display: flex;
	align-items: center;
	position: absolute;
	width: 100%;
	top: 6.2rem;
`;

const Ellipse = styled.div<{ $left?: string }>`
	width: 1.6rem;
	height: 1.6rem;
	border-radius: 50%;
	background: white;
	position: absolute;
	left: ${({ $left }) => $left};
`;

const DashedBorder = styled.div`
	border-bottom: 1px dashed ${colors.GREY.E2};
	width: 100%;
`;

const SeatBoxWrapper = styled.div<{
	isDesktop?: boolean;
	paddingBottom: string;
}>`
	background-color: ${colors.GREY.F8};
	border-radius: 0.8rem;
	padding: 1.2rem;

	.seatbox-disclaimer {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_XS)};
		color: ${colors.GREY_DS.G4a};
	}

	.seatbox-section-title {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)}
		color: ${colors.GREY_DS.G4};
		padding-bottom: ${({ paddingBottom }) => paddingBottom};
	}

	.seat-number {
		${({ isDesktop }) =>
			isDesktop
				? getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)
				: getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		padding: 0.4rem 0;
	}

	.seat-variant {
		${({ isDesktop }) =>
			isDesktop
				? getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)
				: getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)};
	}
`;

const DisclaimerBoxDetail = styled.div<{
	isDesktop?: boolean;
	customDisclaimerHeadingFontStyling?: string;
}>`
	display: flex;
	${({ isDesktop }) =>
		getRemValuesForStyling(
			{
				'margin-bottom': isDesktop ? 8 : 0,
			},
			isDesktop,
		)}
	&:last-child {
		margin-bottom: 0;
	}
	&:only-child {
		margin-bottom: 0;
		p {
			${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_REGULAR)};
			margin-left: 0;
		}
	}
	p {
		${({ isDesktop }) =>
			getRemValuesForStyling(
				{ 'margin-left': isDesktop ? 8 : 0 },
				isDesktop,
			)}
		${({ customDisclaimerHeadingFontStyling }) =>
			customDisclaimerHeadingFontStyling
				? customDisclaimerHeadingFontStyling
				: `${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)};
		&:only-child {
			margin-left:0;
			${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_SMALL)};
		}`}
	}
`;

const EditLink = styled.span`
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)};
	color: ${colors.TEXT_BEACH};
	cursor: pointer;
`;

const PayableWrapper = styled.div<{
	isDesktop?: boolean;
	$displayBorder?: boolean;
}>`
	border-top: 1px solid ${colors.GREY.E2};
	display: flex;
	padding-top: ${({ isDesktop }) => (isDesktop ? '2.4rem' : '1.6rem')};
	padding-bottom: ${({ isDesktop }) => (isDesktop ? '3.6rem' : '1.2rem')};
	justify-content: space-between;
	span {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
	}
`;

const BookingDetailsBoxComponent = ({
	// @ts-expect-error TS(7031): Binding element 'product' implicitly has an 'any' ... Remove this comment to see the full error message
	product,
	// @ts-expect-error TS(7031): Binding element 'booking' implicitly has an 'any' ... Remove this comment to see the full error message
	booking,
	// @ts-expect-error TS(7031): Binding element 'pricing' implicitly has an 'any' ... Remove this comment to see the full error message
	pricing,
	ctaSection = null,
	disclaimerText = null,
	disclaimerHeading = null,
	disclaimerTick = null,
	displayBorder = false,
	seatNumbers = null,
	customDisclaimerHeadingFontStyling = null,
	addPadding = false,
	editClickHandler = [],
	// @ts-expect-error TS(7031): Binding element 'isDesktop' implicitly has an 'any... Remove this comment to see the full error message
	isDesktop,
}) => {
	const { name: productName } = product;
	const {
		selectedDate,
		selectedTime,
		selectionMap,
		selectedTourId,
		selectedVariantId,
	} = booking;
	const { inventoryMapByDateTime, currency } = pricing;
	const numPax = getSelectedNumberFromMap(
		getDefaultPaxType(pricing),
		selectionMap,
	);
	const getVariantPrice = () => {
		const selectedTour = inventoryMapByDateTime[selectedDate][
			selectedTime
		].find((tour: any) => tour.tourId === selectedTourId);
		if (!selectedTour) return null;
		const price = getListingPriceFromPriceProfile(
			selectedTour.priceProfile,
		);

		return getLocalisedPrice(
			Number(numPax * price),
			currency,
			(Router?.router?.query?.lang || 'en') as string,
		);
	};
	const getSeatVariantName = () =>
		product.variants.filter(
			(variant: any) => variant.id === selectedVariantId,
		)[0]?.name;

	const seatNumbersArr = (seatNumbers as any)?.trim().split(', ');
	const isSingleTicket = seatNumbersArr?.length === 1;

	return (
		<BookingBox
			$displayBorder={displayBorder}
			$addPadding={addPadding}
			isDesktop={isDesktop}
		>
			<BookingBoxHeading>{productName}</BookingBoxHeading>
			<BookingBoxDetails isDesktop={isDesktop}>
				<BoxDetail isDesktop={isDesktop} className='block'>
					<IconTextWrapper>
						<CalendarIcon />
						<p className='block'>
							{selectedDate
								? getSelectSlotDateTimeString(
										booking,
										pricing,
										'EN',
										false,
								  )
								: '-'}
						</p>
					</IconTextWrapper>

					<Conditional
						if={selectedDate && editClickHandler.length >= 1}
					>
						<EditLink
							className='block'
							onClick={editClickHandler[0]}
							aria-label={strings.CMN_EDIT}
							title='Edit date'
							role='button'
						>
							{strings.CMN_EDIT}
						</EditLink>
					</Conditional>
				</BoxDetail>
				<BoxDetail isDesktop={isDesktop} className='block'>
					<IconTextWrapper>
						<ClockIcon />
						<p className='block'>
							{selectedTime
								? getHumanReadableTime(selectedTime)
								: '-'}
						</p>
					</IconTextWrapper>

					<Conditional
						if={selectedTime && editClickHandler.length >= 2}
					>
						<EditLink
							className='block'
							onClick={editClickHandler[1]}
							aria-label='edit time'
							title='Edit time'
							role='button'
						>
							{strings.CMN_EDIT}
						</EditLink>
					</Conditional>
				</BoxDetail>
				<BoxDetail isDesktop={isDesktop} className='block'>
					<IconTextWrapper>
						<UserIcon />
						<p className='block'>
							{(!!selectionMap &&
								Object.values(selectionMap)?.some(
									paxNum => Number(paxNum) > 0,
								) &&
								`${numPax} 
								${numPax === 1 ? 'Ticket' : 'Tickets'}`) ||
								'-'}
						</p>
					</IconTextWrapper>

					<Conditional
						if={
							!!selectionMap &&
							Object.values(selectionMap)?.some(
								paxNum => Number(paxNum) > 0,
							) &&
							numPax &&
							editClickHandler.length >= 3
						}
					>
						<EditLink
							className='block'
							onClick={editClickHandler[2]}
							aria-label='edit pax'
							title='Edit pax'
							role='button'
						>
							{strings.CMN_EDIT}
						</EditLink>
					</Conditional>
				</BoxDetail>

				<Conditional if={!seatNumbers}>
					<BoxDetail
						isDesktop={isDesktop}
						isLast
						$displayBorder={displayBorder}
						className='block'
					>
						<IconTextWrapper>
							<ChairIcon />
							<span className='block'>
								{selectedTourId ? getSeatVariantName() : '-'}
							</span>
						</IconTextWrapper>

						<Conditional
							if={selectedTourId && editClickHandler.length >= 4}
						>
							<EditLink
								className='block'
								onClick={editClickHandler[3]}
								aria-label='edit seat'
								title='Edit seat'
								role='button'
							>
								{strings.CMN_EDIT}
							</EditLink>
						</Conditional>
					</BoxDetail>
				</Conditional>

				<Conditional if={seatNumbers}>
					<SeatDetailsContainer>
						<SeatBoxWrapper
							paddingBottom={'0.2rem'}
							isDesktop={isDesktop}
						>
							<p className='seatbox-section-title'>Section</p>
							<p className='seat-variant'>
								{getSeatVariantName()}
							</p>
						</SeatBoxWrapper>

						<TicketTearPoint>
							<Ellipse $left={'-0.8rem'}></Ellipse>
							<DashedBorder></DashedBorder>
							<Ellipse
								$left={isDesktop ? '34.4rem' : '31.9rem'}
							></Ellipse>
						</TicketTearPoint>

						{/* @ts-expect-error TS(2769): No overload matches this call. */}
						<SeatBoxWrapper isDesktop={isDesktop}>
							<p className='seatbox-section-title'>
								{strings.BROADWAY_SELECT.YOUR_SEATS}
							</p>
							<p className='seat-number'>{seatNumbers}</p>

							<Conditional if={!isSingleTicket}>
								<p className='seatbox-disclaimer'>
									Your seats are together
								</p>
							</Conditional>
						</SeatBoxWrapper>
					</SeatDetailsContainer>
				</Conditional>

				<Conditional if={disclaimerText || disclaimerHeading}>
					<BookingBoxDisclaimer
						isDesktop={isDesktop}
						$displayBorder={displayBorder}
					>
						<Conditional if={disclaimerHeading}>
							<DisclaimerBoxDetail
								// @ts-expect-error TS(2769): No overload matches this call.
								customDisclaimerHeadingFontStyling={
									customDisclaimerHeadingFontStyling
								}
								isDesktop={isDesktop}
							>
								<Conditional if={disclaimerTick}>
									<TickIcon />
								</Conditional>
								<p className='block'>{disclaimerHeading}</p>
							</DisclaimerBoxDetail>
						</Conditional>

						<Conditional if={disclaimerText}>
							<DisclaimerBoxDetail isDesktop={isDesktop}>
								<p className='block'>{disclaimerText}</p>
							</DisclaimerBoxDetail>
						</Conditional>
					</BookingBoxDisclaimer>
				</Conditional>
				<PayableWrapper
					isDesktop={isDesktop}
					$displayBorder={displayBorder}
				>
					<span className='block'>{strings.CP_TOTAL_PAYABLE}</span>
					<span className='block'>
						{selectedVariantId ? getVariantPrice() : 0}
					</span>
				</PayableWrapper>
				{ctaSection}
			</BookingBoxDetails>
		</BookingBox>
	);
};

const BookingDetailsBox = withRouter(
	connect(mapStateToProps, mapDispatchToProps)(BookingDetailsBoxComponent),
);

export default BookingDetailsBox;
