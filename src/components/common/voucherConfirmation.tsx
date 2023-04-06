import React from 'react';
import Link from 'next/link';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import Image from 'Components/common/image';

import { TicketClockSvg } from 'Assets/svg/confirmationPageCta';
import {
	CalendarSvgNew,
	LocationSvg,
	PaxSvgNew,
	ScheduleSvg,
	TicketSvg,
} from 'Assets/svg/product';

import { trackEvent } from 'Utils/analytics';
import {
	isComboVariant,
	isSeatmap,
	isTourGroupOpenDated,
} from 'Utils/bookingFlowUtils';
import {
	getCommonTourUserFields,
	getPeopleDisplayDescription,
	getSelectSlotDateTimeString as getSlotDescriptionfromBookingUtils,
	getTicketDescription as getTicketDescriptionfromBookingUtils,
	getTourSelectionState,
} from 'Utils/bookingUtils';
import { getBreakupObject, getPricePayable } from 'Utils/breakupUtils';
import { handleViewTickets } from 'Utils/confirmationScreen';
import { formatTime, getDayName } from 'Utils/dateUtils';
import dayjs from 'Utils/dayjsUtil';
import { formatPrice } from 'Utils/gen';
import { getImgixImageUrl } from 'Utils/imageUtils';
import PlatformUtils from 'Utils/platformUtils';
import {
	getAddressAsString,
	getFormattedValidUntilDate,
} from 'Utils/productUtils';
import {
	getPeopleDescription,
	getSlotDescription as getSlotDescriptionfromSeatmapUtils,
	getTicketDescription as getTicketDescriptionfromSeatmapUtils,
} from 'Utils/seatmapUtils';
import { capitalizeFirstLetter, getFirstName } from 'Utils/stringUtils';
import { getPrefixedTourName } from 'Utils/tourUtils';

import {
	FIELD_NAME,
	FLEXIBLE_START_TIME,
	VALIDITY_TYPES,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import TYPE_LABELS from 'Static/typography/labels';

import LSpan from './localizedTags/localizedSpan';
import Conditional from './conditional';

const DesktopVoucherWrapper = styled.div<{ isCombo: boolean }>`
	.voucher-wrapper {
		width: 38.4rem;
		margin: auto;
		border-radius: 0.8rem;
		background-color: #ffffff;
		position: relative;
		border: 1px solid ${colors.DADDY};

		.product-details-image-wrapper {
			display: flex;
			justify-content: space-between;
			margin-bottom: ${({ isCombo }) => (isCombo ? '0' : '3.2rem')};
			border-bottom: 1px dashed ${colors.GREY_DS.G6};

			.product-image {
				flex-shrink: 0;
				margin-left: 1.6rem;

				img {
					height: 6.6rem;
					width: 10.4rem;
					border-radius: 0.4rem;
				}
			}
		}

		.info-item {
			display: flex;
			text-overflow: ellipsis;
			overflow: hidden;
			margin-bottom: 1.2rem;

			svg {
				flex-shrink: 0;
				display: inline-block;
				width: 1.6rem;
				height: 1.6rem;
				margin-right: 1.2rem;
				padding-top: 0.1rem;
				fill: ${colors.GREY_DS.G2};
			}

			&.highlighted {
				color: ${colors.PURPS};

				svg {
					fill: ${colors.PURPS};
				}

				.normal {
					color: ${colors.GREY_DS.G2};
					font-size: 0.9em !important;
				}
			}

			&.small {
				font-size: 1em;
			}
		}

		.product-details {
			margin: 2em;

			.id-section {
				margin-bottom: 0.4rem;

				.light-text {
					color: ${colors.GREY_DS.G2};
					${getFontDetailsByLabel(TYPE_LABELS.MISC_OVERLINE)};
				}
			}

			.product-name-price {
				display: flex;
				flex-direction: column;
				padding-bottom: 3.2rem;

				.product-name {
					margin-bottom: 1.6rem;
					${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
				}

				.product-price {
					display: flex;

					.price-currency,
					.price-value {
						${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)};
						white-space: nowrap;
					}
				}
			}

			.people-desc,
			.address-info,
			.schedule-info,
			.ticket-info,
			.validity-details {
				display: flex;
				justify-content: flex-start;
				align-items: center;
				margin-bottom: 1.2rem;

				svg {
					height: 1.6rem;
					width: 1.6rem;
					margin-right: 1.2rem;
					box-sizing: content-box;
				}

				div,
				span {
					${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_MEDIUM)};
				}
			}

			.validity-details span {
				width: 100%;
			}

			.view-booking {
				margin-top: 2rem;
				border-top: 1px solid ${colors.GREY_DS.G6};

				a {
					background-color: ${colors.PURPS};
					width: 100%;
					margin: 2rem 0;
					padding: 1.1rem 0 1.3rem;
					border-radius: 0.8rem;
					height: 4.8rem;
					display: block;
					color: #fff;
					text-align: center;
					text-decoration: none;
					transition: all 0.3s ease-in-out;

					span {
						${getFontDetailsByLabel(TYPE_LABELS.BUTTON_BIG)};
					}

					&:hover {
						box-shadow: 0px 8px 15px rgba(128, 0, 255, 0.3);
					}
				}
			}
		}

		.voucher-border {
			height: 0.1em;
			background: #e9e9e9;
			margin: 0 1.3em;
		}

		.voucher-email {
			margin: 1.6em 1.3em 2.4em 1.3em;

			.voucher-email-text {
				font-size: 1.4em;
				margin-bottom: 1em;

				strong {
					font-weight: 500;
				}
			}

			.voucher-chat {
				text-align: right;
				font-family: ${fonts.AVENIR};
				font-size: 1.2em;
				font-weight: 500;
				color: ${colors.PURPS};
				text-transform: uppercase;
				display: flex;
				justify-content: flex-end;

				.voucher-chat-text {
					font-size: 1rem;
					cursor: pointer;
					margin-bottom: 1em;
				}

				.voucher-chat-svg {
					height: 1.2em;
					width: 1.2em;

					svg {
						margin-left: 0.5em;
						width: 100%;
						height: 100%;
						fill: ${colors.PURPS};
					}
				}
			}
		}

		.combo-tour-details-section {
			margin: 1.2rem 0 3.2rem;
		}
	}
`;

const MobileVoucherWrapper = styled.div`
	.voucher-wrapper {
		.product-details {
			.people-desc,
			.address-info,
			.schedule-info,
			.ticket-info,
			.info-item,
			.validity-details {
				display: flex;
				align-content: center;
				margin-top: 1.2rem;

				svg {
					height: 1.6rem;
					width: 1.6rem;
				}
			}

			.people-desc-text,
			.ticket-info-text,
			.info-item span,
			.validity-details span {
				margin-left: 1.2rem;
				margin-top: -0.4rem;
				color: ${colors.GREY_DS.G2};
				${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_MEDIUM)};
			}

			.validity-details span {
				width: 100%;
			}
		}
	}
`;

const TourSegment = styled.div`
	padding: 2rem 0;
	border-bottom: 1px dashed ${colors.GREY.E2};

	&:last-child {
		border-bottom: none;
		padding: 1.6rem 0 0;
	}
`;

const TourName = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
	color: ${colors.GREY['44']};
	margin-bottom: 1.6rem;
`;

const TourSlotDetails = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_MEDIUM)};
	color: ${colors.GREY['44']};
	margin-bottom: 0.4rem;
	display: flex;
	align-items: center;

	svg {
		margin-right: 1.2rem;
	}
`;

const BookingId = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.MISC_OVERLINE_LARGE)};
	color: ${colors.GREY['44']};
	margin-bottom: 0.4rem;
`;

const TourPax = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_MEDIUM)};
	color: ${colors.GREY['44']};

	display: flex;
	align-items: center;

	svg {
		margin-right: 1.2rem;
	}
`;

const TicketButton = styled.div`
	border: 1px solid ${colors.PURPS};
	border-radius: 0.8rem;
	width: 100%;
	margin: 2rem 0 0;
	padding: 1.1rem 0 1.3rem;
	height: 4.8rem;
	display: block;
	color: ${colors.PURPS};
	text-align: center;
	text-decoration: none;
	cursor: pointer;
	transition: all 0.3s ease-in-out;

	&.combo-ticket-button span {
		text-transform: capitalize;
		${getFontDetailsByLabel(TYPE_LABELS.BUTTON_BIG)};
	}

	&:hover {
		box-shadow: 0 8px 15px rgba(128, 0, 255, 0.3);
	}
`;

const VoucherOuterWrapper = PlatformUtils.isDesktop()
	? DesktopVoucherWrapper
	: MobileVoucherWrapper;

type Props = {
	product?: any;
	pricing?: any;
	booking?: any;
	imageNumber?: number;
	showViewBooking?: boolean;
	ticketMap?: any;
	currenciesMap?: Record<string, any>;
	params: any;
};

const VoucherConfirmation = ({
	product,
	pricing,
	booking,
	showViewBooking,
	params,
	ticketMap,
	currenciesMap,
}: Props) => {
	const {
		name: productName,
		currency,
		variants,
		imageUploads: productImages,
	} = product;
	const {
		bookingId,
		bookingResponse,
		instantCheckout,
		selectedVariantId,
		comboSelections,
		itineraryDetails,
	} = booking;
	const { instantCheckout: instantCheckoutParam } = params;
	const {
		id: itineraryId,
		uiOrderId,
		pricePayableClientCurrencyAmount,
		pricePayableClientCurrencyCode,
	} = bookingResponse;
	const { bookings } = itineraryDetails ?? bookingResponse;
	const { creationDateTime } = bookings?.[0] ?? {};
	const isCombo =
		isComboVariant(pricing, selectedVariantId) ||
		comboSelections?.length > 1;
	let userFields;
	if (isCombo) {
		userFields = getCommonTourUserFields(booking);
	} else {
		userFields = booking?.userFields;
	}
	const isSeatmapProduct = isSeatmap(pricing);
	const nameIndex = userFields?.[0].findIndex(
		(field: any) => field?.name === FIELD_NAME.NAME,
	);
	const name = userFields?.[0]?.[nameIndex]?.value;
	const userName = getFirstName(name);
	const slotDesc = isSeatmapProduct
		? getSlotDescriptionfromSeatmapUtils(booking, pricing)
		: getSlotDescriptionfromBookingUtils(booking, pricing, product);
	const ticketDesc = isSeatmapProduct
		? // @ts-expect-error TS(2554): Expected 1 arguments, but got 2.
		  getTicketDescriptionfromSeatmapUtils(booking, pricing)
		: getTicketDescriptionfromBookingUtils(booking, pricing);
	const peopleDisplayDesc = isSeatmapProduct
		? getPeopleDescription(booking)
		: getPeopleDisplayDescription(booking);
	const address = getAddressAsString(product);
	const breakup = getBreakupObject(booking);
	const pricePayable =
		getPricePayable(breakup) || pricePayableClientCurrencyAmount;
	const pricePayableCurrency = getPricePayable(breakup)
		? currency
		: currenciesMap?.[pricePayableClientCurrencyCode] || {};
	const imageUrl = getImgixImageUrl(productImages?.[0]?.url);

	const getValidityDetails = ({ ticketValidity }: any) => {
		const { ticketValidityType: validityType } = ticketValidity;

		if (
			!(
				validityType === VALIDITY_TYPES.UNTIL_DATE ||
				(validityType === VALIDITY_TYPES.UNTIL_DAYS_FROM_PURCHASE &&
					creationDateTime)
			)
		)
			return null;

		return (
			<div className='validity-details'>
				<TicketClockSvg />
				<span className='description'>
					{strings.formatString(
						strings.VALIDITY.VALID_UNTIL,
						getFormattedValidUntilDate({
							ticketValidity,
							creationDateTime,
						}),
					)}
				</span>
			</div>
		);
	};

	const getTourSlotDetails = (selectionState: any) => {
		let editSectionText = '';
		if (selectionState) {
			const { selectedTourDate, selectedTourTime } = selectionState;
			const dayJSDate = dayjs(selectedTourDate);
			const day = getDayName(dayJSDate);
			const formattedDate = dayJSDate.format('D MMMM, YYYY');
			if (selectedTourTime === FLEXIBLE_START_TIME) {
				editSectionText = `${day}, ${formattedDate}`;
			} else {
				editSectionText = `${day}, ${formattedDate}, ${formatTime(
					selectedTourTime,
				)}`;
			}
		}

		return editSectionText;
	};

	const getTourPax = (tourSelectionMap: any, tourGroupSize: any) => {
		if (tourGroupSize) {
			return strings.formatString(strings.PPD_GROUP_SIZE, tourGroupSize);
		}

		return Object.entries(tourSelectionMap)
			?.filter(([_paxType, paxNum]) => Number(paxNum) > 0)
			.map(([paxType, paxNum]) => {
				const name =
					(Number(paxNum) > 1
						? strings.CP_PERSON_TYPES[paxType]?.plural
						: strings.CP_PERSON_TYPES[paxType]?.singular) ||
					capitalizeFirstLetter(String(paxType));
				return `${paxNum} ${name}`;
			})
			.join(', ');
	};

	const getTourDetailsSection = () => {
		if (!isCombo) return null;

		const variant = variants.find(
			(variant: any) => variant?.id === selectedVariantId,
		);

		return variant?.tours.map((tour: any) => {
			const { id } = tour;
			const selectionState = getTourSelectionState(booking, id);

			if (!selectionState) return null;

			const { bookingId, tourSelectionMap, tourGroupSize } =
				selectionState;
			const ticketUrl = ticketMap?.[String(bookingId)]?.url;
			const ticketValidity = ticketValidityMap?.[bookingId] ?? {};

			return (
				<TourSegment key={id}>
					<BookingId>
						{strings.BOOKING_ID}: {bookingId}
					</BookingId>
					<TourName>{getPrefixedTourName(tour)}</TourName>
					<TourSlotDetails>
						<CalendarSvgNew />
						{getTourSlotDetails(selectionState)}
					</TourSlotDetails>
					<TourPax>
						<PaxSvgNew />
						{getTourPax(tourSelectionMap, tourGroupSize)}
					</TourPax>
					{getValidityDetails({
						ticketValidity,
					})}

					<Conditional if={ticketUrl}>
						<TicketButton
							className='combo-ticket-button'
							onClick={() =>
								handleViewTickets(ticketUrl, itineraryId)
							}
						>
							<LSpan>{strings.VIEW_TICKETS.toLowerCase()}</LSpan>
						</TicketButton>
					</Conditional>
				</TourSegment>
			);
		});
	};

	const trackButtonClick = () =>
		trackEvent({
			eventName: 'View Reservation Button Clicked',
			'Itinerary ID': itineraryId,
		});

	const { ticketValidity: ticketValidityMap } =
		itineraryDetails ?? bookingResponse;
	const ticketValidity = ticketValidityMap?.[bookingId] ?? {};
	const isOpenDated = isTourGroupOpenDated(product);
	return (
		// @ts-expect-error TS(2769): No overload matches this call.
		<VoucherOuterWrapper isCombo={isCombo}>
			<div className='voucher-wrapper'>
				<div className='product-details'>
					<Conditional if={PlatformUtils.isDesktop()}>
						<div className='product-details-image-wrapper'>
							<div className='id-product-name-price-wrapper'>
								<div className='id-section'>
									<LSpan className='light-text'>
										{isCombo
											? strings.ITINERARY_ID
											: strings.BOOKING_ID}
										&nbsp;
										{isCombo ? uiOrderId : bookingId}
									</LSpan>
								</div>
								<div className='product-name-price'>
									<div className='product-name'>
										{productName}
									</div>
									<div className='product-price'>
										<div className='price-value'>
											{formatPrice(
												pricePayable,
												pricePayableCurrency,
											)}
										</div>
									</div>
								</div>
							</div>

							<Conditional if={imageUrl}>
								<div className='product-image'>
									<Image
										src={imageUrl}
										width={104}
										height={66}
										alt={productName}
									/>
								</div>
							</Conditional>
						</div>
					</Conditional>

					<Conditional if={isCombo}>
						<div className='combo-tour-details-section'>
							{getTourDetailsSection()}
						</div>
					</Conditional>

					<Conditional if={!isCombo}>
						<div className='people-desc'>
							<div className='people-desc-svg'>
								<PaxSvgNew />
							</div>
							<div className='people-desc-text'>
								{`${userName}, ${peopleDisplayDesc}`}
							</div>
						</div>

						<Conditional
							if={
								slotDesc &&
								!instantCheckout &&
								!instantCheckoutParam &&
								!isOpenDated
							}
						>
							<div className='ticket-info'>
								<div className='ticket-info-svg'>
									<CalendarSvgNew />
								</div>
								<div className='ticket-info-text'>
									{slotDesc}
								</div>
							</div>
						</Conditional>
						{getValidityDetails({
							ticketValidity,
						})}

						<Conditional if={ticketDesc}>
							{isSeatmapProduct ? (
								<div className='info-item'>
									<TicketSvg />
									<span className='description'>
										{ticketDesc
											.split('\n')
											.map((i: any, index: any) => (
												<div key={index}>{i}</div>
											))}
									</span>
								</div>
							) : (
								<div className='ticket-info'>
									<div className='ticket-info-svg'>
										<ScheduleSvg />
									</div>
									<div className='ticket-info-text'>
										{ticketDesc}
									</div>
								</div>
							)}
						</Conditional>

						<Conditional if={address}>
							<div className='info-item'>
								<LocationSvg />
								<span>{address}</span>
							</div>
						</Conditional>
					</Conditional>

					<Conditional if={showViewBooking}>
						<div
							className='view-booking'
							onClick={trackButtonClick}
						>
							<Link
								href={`/profile/[profileTypePage]?nav=BOOKING&tab=UPCOMING&itineraryId=${itineraryId}`}
								as={`/profile/booking?nav=BOOKING&tab=UPCOMING&itineraryId=${itineraryId}`}
								prefetch={false}
							>
								<a>
									<LSpan>
										{strings.BPOC_VIEW_RESERVATION}
									</LSpan>
								</a>
							</Link>
						</div>
					</Conditional>
				</div>
			</div>
		</VoucherOuterWrapper>
	);
};

export default VoucherConfirmation;
