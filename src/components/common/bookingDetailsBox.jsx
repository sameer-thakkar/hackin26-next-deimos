/* Node Dependencies */
import React from 'react';
import styled from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';

/* Constants */
import { strings } from 'Constants/strings';
import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';

/* Assets */
import {
	CalendarIcon,
	ChairIcon,
	ClockIcon,
	TickIcon,
	UserIcon,
} from 'Assets/svg/bookingPage';

/* Utils */
import {
	getSelectedNumberFromMap,
	getSlotDescription,
} from 'Utils/bookingUtils';
import { getHumanReadableTime } from 'Utils/dateUtils';
import { getDefaultPaxType } from 'Utils/bookingFlowUtils';
import { mapDispatchToProps, mapStateToProps } from 'Utils/mappedProps';
import { getRemValuesForStyling } from 'Utils/stylingUtils';

/* Components */
import Conditional from 'Components/common/conditional';
import { getListingPriceFromPriceProfile } from '../../utils/pricingUtils';

const BookingBox = styled.div`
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

const BookingBoxHeading = styled.h3`
	${({ customDisclaimerHeadingFontStyling }) =>
		customDisclaimerHeadingFontStyling
			? customDisclaimerHeadingFontStyling
			: `${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};`}
`;

const BookingBoxDetails = styled.div`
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

const BoxDetail = styled.p`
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

const IconTextWrapper = styled.span`
	display: flex;
	align-items: center;
	svg {
		margin-right: 8px;
	}
	span {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_MEDIUM)}
	}
`;

const BookingBoxDisclaimer = styled.div`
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

const DisclaimerBoxDetail = styled.div`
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
	color: ${colors.BEACH};
	cursor: pointer;
`;

const PayableWrapper = styled.div`
	border-top: 1px solid ${colors.GREY.E2};
	display: flex;
	${({ isDesktop }) =>
		getRemValuesForStyling({ 'padding-top': 24 }, isDesktop)}
	${({ isDesktop, $displayBorder }) =>
		getRemValuesForStyling(
			{ 'margin-bottom': isDesktop ? ($displayBorder ? 32 : 61) : 40 },
			isDesktop,
		)};
	justify-content: space-between;
	span {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
	}
`;

const BookingDetailsBoxComponent = ({
	product,
	booking,
	pricing,
	currencies,
	ctaSection = null,
	disclaimerText = null,
	disclaimerHeading = null,
	disclaimerTick = null,
	displayBorder = false,
	customDisclaimerHeadingFontStyling = null,
	addPadding = false,
	editClickHandler = [],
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
		].find(tour => tour.tourId === selectedTourId);
		if (!selectedTour) return null;
		const price = getListingPriceFromPriceProfile(
			selectedTour.priceProfile,
		);
		return `${currency.localSymbol}${(numPax * price).toFixed(2)}`;
	};
	const getVariantName = () =>
		product.variants.filter(variant => variant.id === selectedVariantId)[0]
			?.name;
	return (
		<BookingBox
			$displayBorder={displayBorder}
			$addPadding={addPadding}
			isDesktop={isDesktop}
		>
			<BookingBoxHeading
				customDisclaimerHeadingFontStyling={
					customDisclaimerHeadingFontStyling
				}
			>
				{productName}
			</BookingBoxHeading>
			<BookingBoxDetails isDesktop={isDesktop}>
				<BoxDetail isDesktop={isDesktop} className='block'>
					<IconTextWrapper>
						<CalendarIcon />
						<span className='block'>
							{selectedDate
								? getSlotDescription(
										booking,
										pricing,
										product,
										'EN',
										false,
								  )
								: '-'}
						</span>
					</IconTextWrapper>
					<Conditional
						if={selectedDate && editClickHandler.length >= 1}
					>
						<EditLink
							className='block'
							onClick={editClickHandler[0]}
						>
							{strings.CMN_EDIT}
						</EditLink>
					</Conditional>
				</BoxDetail>
				<BoxDetail isDesktop={isDesktop} className='block'>
					<IconTextWrapper>
						<ClockIcon />
						<span className='block'>
							{selectedTime
								? getHumanReadableTime(selectedTime)
								: '-'}
						</span>
					</IconTextWrapper>
					<Conditional
						if={selectedTime && editClickHandler.length >= 2}
					>
						<EditLink
							className='block'
							onClick={editClickHandler[1]}
						>
							{strings.CMN_EDIT}
						</EditLink>
					</Conditional>
				</BoxDetail>
				<BoxDetail isDesktop={isDesktop} className='block'>
					<IconTextWrapper>
						<UserIcon />
						<span className='block'>
							{(!!selectionMap &&
								Object.values(selectionMap)?.some(
									paxNum => Number(paxNum) > 0,
								) &&
								numPax) ||
								'-'}
						</span>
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
						>
							{strings.CMN_EDIT}
						</EditLink>
					</Conditional>
				</BoxDetail>
				<BoxDetail
					isDesktop={isDesktop}
					isLast
					$displayBorder={displayBorder}
					className='block'
				>
					<IconTextWrapper>
						<ChairIcon />
						<span className='block'>
							{selectedTourId ? getVariantName() : '-'}
						</span>
					</IconTextWrapper>
					<Conditional
						if={selectedTourId && editClickHandler.length >= 4}
					>
						<EditLink
							className='block'
							onClick={editClickHandler[3]}
						>
							{strings.CMN_EDIT}
						</EditLink>
					</Conditional>
				</BoxDetail>
				<Conditional if={disclaimerText || disclaimerHeading}>
					<BookingBoxDisclaimer
						isDesktop={isDesktop}
						$displayBorder={displayBorder}
					>
						<Conditional if={disclaimerHeading}>
							<DisclaimerBoxDetail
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
