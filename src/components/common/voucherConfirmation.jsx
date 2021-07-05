import React from 'react';
import PropTypes from 'prop-types';
import { List } from 'immutable';
import Link from 'next/link';
import styled from 'styled-components';
import moment from 'moment';
import {
	getCommonTourUserFields,
	getPeopleDisplayDescription,
	getSlotDescription as getSlotDescriptionfromBookingUtils,
	getTicketDescription as getTicketDescriptionfromBookingUtils,
	getTourSelectionState,
} from 'Utils/bookingUtils';
import { getBreakupObject, getPricePayable } from 'Utils/breakupUtils';
import { capitalizeFirstLetter, getFirstName } from 'Utils/stringUtils';
import { formatPrice } from 'Utils/gen';
import { getImgixImageUrl } from 'Utils/imageUtils';
import LSpan from './localizedTags/localizedSpan';
import { strings } from 'Constants/strings';
import Conditional from './conditional';
import { getAddressAsString } from 'Utils/productUtils';
import { isComboVariant, isSeatmap } from 'Utils/bookingFlowUtils';
import {
	getPeopleDescription,
	getSlotDescription as getSlotDescriptionfromSeatmapUtils,
	getTicketDescription as getTicketDescriptionfromSeatmapUtils,
} from 'Utils/seatmapUtils';
import {
	CalendarSvg,
	LocationSvg,
	PaxSvg,
	ScheduleSvg,
	TicketSvg,
} from 'Assets/svg/product';
import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import PlatformUtils from 'Utils/platformUtils';
import { formatTime, getDayName } from 'Utils/dateUtils';
import { FIELD_NAME, FLEXIBLE_START_TIME } from 'Constants/constants';
import { handleViewTickets } from 'Utils/confirmationScreen';
import { getPrefixedTourName } from 'Utils/tourUtils';

const DesktopVoucherWrapper = styled.div`
	.voucher-wrapper {
		width: 34em;
		margin: auto;
		border-radius: 0.5em;
		background-color: #ffffff;
		box-shadow: 0 0 1em 0 rgba(0, 0, 0, 0.1);
		position: relative;
		padding-bottom: 0.1em;

		.cut-left,
		.cut-right {
			height: 2.4em;
			width: 2.4em;
			border-radius: 1em;
			background: white;
			position: absolute;
			margin-top: -1.2em;
		}

		.cut-left {
			margin-left: -1.2em;
			left: 0;
			background: linear-gradient(to left, #eaeaea, #ffffff);
			background: linear-gradient(
				to right,
				rgba(255, 255, 255, 1) 0%,
				rgba(255, 255, 255, 1) 36%,
				rgba(234, 234, 234, 1) 100%
			);
		}

		.cut-right {
			margin-right: -1.2em;
			right: 0;
			background: linear-gradient(to right, #eaeaea, #ffffff);
			background: linear-gradient(
				to left,
				rgba(255, 255, 255, 1) 0%,
				rgba(255, 255, 255, 1) 36%,
				rgba(234, 234, 234, 1) 100%
			);
		}

		.product-image {
			border-top-left-radius: 0.5em;
			border-top-right-radius: 0.5em;
			height: 20.5em;
			position: relative;
			background-size: cover;
			width: 100%;
			overflow: hidden;

			.product-image-img {
				max-width: 35em;
				position: absolute;
				top: 0;
			}
		}

		.info-item {
			display: flex;
			padding: 0.8em 0;
			text-overflow: ellipsis;
			overflow: hidden;
			line-height: 3em;
			color: ${colors.GREY['6A']};
			vertical-align: middle;

			svg {
				flex-shrink: 0;
				display: inline-block;
				width: 2em;
				height: 2em;
				margin-right: 1em;
				fill: ${colors.GREY['6A']};
			}

			&.highlighted {
				color: ${colors.PINK};

				svg {
					fill: ${colors.PINK};
				}

				.normal {
					color: ${colors.GREY['6A']};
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
				border-bottom: 1px dashed ${colors.GREY.E2};
				padding: 2em 0;
				margin-bottom: 3em;

				.light-text {
					font-size: 1.4rem;
					line-height: 2rem;
					color: ${colors.GREY['66']};
				}

				.bold-text {
					font-weight: 500;
					font-size: 1.5em;
					color: ${colors.CHARCOAL};
					padding-left: 0.6em;
				}
			}

			.product-name-price {
				display: flex;
				justify-content: space-between;
				margin-bottom: 1.4em;

				.product-name {
					font-family: ${fonts.GRAPHIK};
					font-size: 1.6rem;
					line-height: 2.4rem;
					font-weight: 600;
					color: ${colors.GREY['44']};
					margin-right: 2rem;
				}

				.product-price {
					display: flex;

					.price-currency {
						font-family: ${fonts.GRAPHIK};
						font-size: 1.6rem;
						line-height: 2.4rem;
						font-weight: 600;
						color: ${colors.GREY['44']};
						white-space: nowrap;
					}

					.price-value {
						font-family: ${fonts.GRAPHIK};
						font-size: 1.6rem;
						line-height: 2.4rem;
						font-weight: 600;
						color: ${colors.GREY['44']};
						white-space: nowrap;
					}
				}
			}

			.people-desc,
			.address-info,
			.schedule-info,
			.ticket-info {
				font-size: 1.5em;
				display: flex;
				justify-content: flex-start;
				align-content: center;
				margin: 0.4em 0;
				color: ${colors.GREY['6A']};

				svg {
					height: 1.2em;
					width: 1.2em;
					fill: ${colors.GREY['6A']};
					padding: 0.1em 0.7em 0 0;
					box-sizing: content-box;
				}
			}

			.view-booking {
				a {
					background-color: #ec1943;
					background-image: linear-gradient(109deg, #fd6280, #ec1943);
					width: 100%;
					margin: 3rem 0;
					border-radius: 3px;
					height: 4rem;
					line-height: 4rem;
					display: block;
					text-align: center;
					color: #fff;
					text-decoration: none;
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
				color: #ec1943;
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
						fill: ${colors.PINK};
					}
				}
			}
		}
	}
`;

const MobileVoucherWrapper = styled.div`
	margin: 2em auto;

	.voucher-wrapper {
		.product-details {
			margin: 3em;

			.id-section {
				margin-bottom: 1.85em;

				.light-text {
					font-weight: 500;
					font-size: 1.5em;
					color: ${colors.GREY.BA};
				}

				.bold-text {
					font-weight: 500;
					font-size: 1.5em;
					color: ${colors.CHARCOAL};
					padding-left: 0.6em;
				}
			}

			.product-name-price {
				display: flex;
				justify-content: space-between;
				margin-bottom: 1.4em;

				.product-name {
					font-family: ${fonts.AVENIR};
					font-size: 1.4em;
					font-weight: 500;
					color: #545454;
				}

				.product-price {
					display: flex;

					.price-currency {
						vertical-align: text-top;
						opacity: 0.4;
						font-family: ${fonts.AVENIR};
						font-size: 1em;
						font-weight: normal;
						color: #777777;
						padding: 0.4em 0.3em;
					}

					.price-value {
						font-family: ${fonts.GRAPHIK};
						font-size: 2.5em;
						line-height: 1.1em;
						font-weight: 600;
						color: #545454;
					}
				}
			}

			.people-desc,
			.address-info,
			.schedule-info,
			.ticket-info {
				font-size: 1.4em;
				display: flex;
				justify-content: flex-start;
				align-content: center;
				margin: 0.4em 0;

				svg {
					height: 1em;
					width: 1em;
					padding: 0.1em 0.7em 0 0;
					box-sizing: content-box;
				}
			}

			.view-booking {
				a {
					background-color: #ec1943;
					background-image: linear-gradient(109deg, #fd6280, #ec1943);
					width: 100%;
					margin: 2rem 0;
					border-radius: 3px;
					height: 4rem;
					line-height: 4rem;
					display: block;
					text-align: center;
					color: #fff;
					text-decoration: none;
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
				font-family: Avenir;
				font-size: 1.2em;
				font-weight: 500;
				color: #ec1943;
				text-transform: uppercase;
				display: flex;
				justify-content: flex-end;

				.voucher-chat-text {
					font-size: 1rem;
				}

				.voucher-chat-svg {
					height: 1.2em;
					width: 1.2em;

					svg {
						margin-left: 0.5em;
						width: 100%;
						height: 100%;
						fill: ${colors.PINK};
					}
				}
			}
		}
	}
`;

const TourSegment = styled.div`
	padding: 1.6rem 0;
	border-bottom: 1px dashed ${colors.GREY.E2};

	&:last-child {
		border-bottom: none;
		padding: 1.6rem 0 0;
	}
`;

const TourName = styled.div`
	font-family: ${fonts.GRAPHIK};
	font-weight: 500;
	font-size: 1.6rem;
	line-height: 2.4rem;
	color: ${colors.GREY['44']};
	margin-bottom: 0.8rem;
`;

const TourSlotDetails = styled.div`
	font-family: ${fonts.AVENIR};
	font-size: 1.2rem;
	line-height: 1.9rem;
	color: ${colors.GREY['66']};
	margin-bottom: 0.4rem;
`;

const BookingId = styled.div`
	font-family: ${fonts.AVENIR};
	font-size: 1.2rem;
	line-height: 1.9rem;
	color: ${colors.GREY['66']};
	margin-bottom: 1.2rem;
`;

const TourPax = styled.div`
	font-family: ${fonts.AVENIR};
	font-size: 1.4rem;
	line-height: 2rem;
	color: ${colors.GREY['44']};
`;

const TicketButton = styled.div`
	width: 100%;
	text-align: center;
	border: 1px solid ${colors.PINK};
	box-sizing: border-box;
	border-radius: 2px;
	margin-top: 1.6rem;
	padding: 1rem 0;
	cursor: pointer;

	span {
		color: ${colors.PINK};
		font-weight: 500;
		font-size: 1.4rem;
		line-height: 1.4rem;
	}
`;

const VoucherOuterWrapper = PlatformUtils.isDesktop()
	? DesktopVoucherWrapper
	: MobileVoucherWrapper;

const VoucherConfirmation = ({
	product,
	pricing,
	booking,
	imageNumber,
	showViewBooking,
	params,
	ticketMap,
}) => {
	const {
		name: productName,
		currency,
		imageUploads = new List(),
		variants,
	} = product;
	const {
		bookingId,
		bookingResponse,
		instantCheckout,
		selectedVariantId,
		comboSelections,
	} = booking;
	const { instantCheckout: instantCheckoutParam } = params;
	const {
		id: itineraryId,
		uiOrderId,
		pricePayableClientCurrencyAmount,
		pricePayableClientCurrencyCode,
	} = bookingResponse;
	const isCombo =
		isComboVariant(pricing, selectedVariantId) || comboSelections?.size > 1;
	let userFields;
	if (isCombo) {
		userFields = getCommonTourUserFields(booking);
	} else {
		userFields = booking.get('userFields');
	}
	const isSeatmapProduct = isSeatmap(pricing);
	const imageIndex = imageUploads.size > 1 ? imageNumber : 0;
	const imageUrl = imageUploads.size
		? getImgixImageUrl(imageUploads.getIn([imageIndex, 'url']))
		: '';
	const nameIndex = userFields
		.get(0)
		.findIndex(field => field.get('name') === FIELD_NAME.NAME);
	const name = userFields.getIn([0, nameIndex, 'value']);
	const userName = getFirstName(name);
	const slotDesc = isSeatmapProduct
		? getSlotDescriptionfromSeatmapUtils(booking, pricing)
		: getSlotDescriptionfromBookingUtils(booking, pricing, product);
	const ticketDesc = isSeatmapProduct
		? getTicketDescriptionfromSeatmapUtils(booking, pricing)
		: getTicketDescriptionfromBookingUtils(booking, pricing);
	const peopleDisplayDesc = isSeatmapProduct
		? getPeopleDescription(booking)
		: getPeopleDisplayDescription(booking);
	const address = getAddressAsString(product);
	const breakup = getBreakupObject(booking);
	const pricePayable =
		getPricePayable(breakup) || pricePayableClientCurrencyAmount;
	const { code } = getPricePayable(breakup)
		? currency
		: { code: pricePayableClientCurrencyCode };

	const getTourSlotDetails = selectionState => {
		let editSectionText = '';
		if (selectionState) {
			const { selectedTourDate, selectedTourTime } = selectionState;
			const momentDate = moment(selectedTourDate);
			const day = getDayName(momentDate);
			const formattedDate = momentDate.format('D MMMM, YYYY');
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

	const getTourPax = (tourSelectionMap, tourGroupSize) => {
		if (tourGroupSize) {
			return strings.formatString(strings.PPD_GROUP_SIZE, tourGroupSize);
		}

		return tourSelectionMap
			?.entrySeq()
			.toArray()
			.filter(([_paxType, paxNum]) => Number(paxNum) > 0)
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
			variant => variant.get('id') === selectedVariantId,
		);

		return variant?.get('tours').map(tour => {
			const { id } = tour;
			const selectionState = getTourSelectionState(booking, id);

			if (!selectionState) return null;

			const {
				bookingId,
				tourSelectionMap,
				tourGroupSize,
			} = selectionState;
			const ticketUrl = ticketMap?.get(String(bookingId))?.get('url');

			return (
				<TourSegment key={id}>
					<TourName>{getPrefixedTourName(tour)}</TourName>
					<TourSlotDetails>
						{getTourSlotDetails(selectionState)}
					</TourSlotDetails>
					<BookingId>
						{strings.BOOKING_ID}: {bookingId}
					</BookingId>
					<TourPax>
						{getTourPax(tourSelectionMap, tourGroupSize)}
					</TourPax>
					<Conditional if={ticketUrl}>
						<TicketButton
							onClick={() => handleViewTickets(ticketUrl)}
						>
							<LSpan>{strings.VIEW_TICKETS}</LSpan>
						</TicketButton>
					</Conditional>
				</TourSegment>
			);
		});
	};

	return (
		<VoucherOuterWrapper>
			<div className='voucher-wrapper'>
				<div className='product-image'>
					<img
						className='product-image-img'
						alt='product'
						src={imageUrl}
					/>
				</div>
				<div className='cut-left' />
				<div className='cut-right' />
				<div className='product-details'>
					<div className='id-section'>
						<LSpan className='light-text'>
							{isCombo
								? strings.ITINERARY_ID
								: strings.BOOKING_ID}
							&nbsp;
						</LSpan>
						<span className='bold-text'>
							{isCombo ? uiOrderId : bookingId}
						</span>
					</div>
					<div className='product-name-price'>
						<div className='product-name'>{productName}</div>
						<div className='product-price'>
							<div className='price-value'>
								{formatPrice(pricePayable, currency)}
							</div>
						</div>
					</div>
					<Conditional if={isCombo}>
						{getTourDetailsSection()}
					</Conditional>
					<Conditional if={!isCombo}>
						<div className='people-desc'>
							<div className='people-desc-svg'>
								<PaxSvg />
							</div>
							<div className='people-desc-text'>
								{`${userName}, ${peopleDisplayDesc}`}
							</div>
						</div>
						<Conditional if={address}>
							<div className='info-item'>
								<LocationSvg />
								<span>{address}</span>
							</div>
						</Conditional>
						<Conditional
							if={
								slotDesc &&
								!instantCheckout &&
								!instantCheckoutParam
							}
						>
							<div className='ticket-info'>
								<div className='ticket-info-svg'>
									<CalendarSvg />
								</div>
								<div className='ticket-info-text'>
									{slotDesc}
								</div>
							</div>
						</Conditional>
						<Conditional if={ticketDesc}>
							{isSeatmapProduct ? (
								<div className='info-item'>
									<TicketSvg />
									<span className='description'>
										{ticketDesc
											.split('\n')
											.map((i, index) => (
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
					</Conditional>
					<Conditional if={showViewBooking}>
						<div className='view-booking'>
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

VoucherConfirmation.propTypes = {
	product: PropTypes.object.isRequired,
	pricing: PropTypes.object.isRequired,
	booking: PropTypes.object.isRequired,
	imageNumber: PropTypes.number,
	showViewBooking: PropTypes.bool,
	ticketMap: PropTypes.object,
};

export default VoucherConfirmation;
