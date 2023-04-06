import React from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import withCookies from 'HOC/withCookies';

import CashbackSection from 'Containers/common/cashbackSection';

import Conditional from 'Components/common/conditional';
import Heading from 'Components/common/heading';
import HtmlSection from 'Components/common/htmlSection';
import Image from 'Components/common/image';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import { notify } from 'Components/common/notify';
import PageLoader from 'Components/common/pageLoader';
import ReadMoreBox from 'Components/common/readMoreBox';
import VoucherConfirmation from 'Components/common/voucherConfirmation';
import AddToCalendar from 'Components/mobile/addToCalendar';
import DownloadSection from 'Components/mobile/downloadSection';
import FreeTourSection from 'Components/mobile/freeTourSection';
import OrderStatusSection from 'Components/mobile/orderStatusSection';
import PopUpFooter from 'Components/mobile/popUpFooter';
import RevampedProductCardGrid from 'Components/mobile/revampedProductCardGrid';
import ShareExperience from 'Components/mobile/shareExperience';
import WhyHeadoutStrip from 'Components/mobile/whyHeadoutStrip';

import { TicketClockSvg } from 'Assets/svg/confirmationPageCta';
import {
	CalendarSvgNew,
	PaxSvgNew,
	PinIconSvg,
	RightArrowIconSvg,
} from 'Assets/svg/product';

import {
	sendVariableToDataLayer,
	setBookingFlowVariablesInDataLayer,
	trackConversion,
	trackOrderCompletion,
	trackPageView,
} from 'Utils/analytics';
import {
	getAnalyticsFlowType,
	isCityExcludedFromViewingTickets,
	isComboVariant,
} from 'Utils/bookingFlowUtils';
import {
	getTourSelectionState,
	getUserEmailFromUserFields,
} from 'Utils/bookingUtils';
import { getBreakupObject, getPricePayable } from 'Utils/breakupUtils';
import {
	getCorrectBookingIdForPolicyContent,
	getEventDetails,
	getStatusText,
	getStrictestPolicy,
	getStrictestTicketValidity,
	handleBookingStage,
	handleViewTickets,
	mapDispatchToProps,
	mapStateToProps,
	shouldDisableTranslate,
	trackLiveChatSales,
} from 'Utils/confirmationScreen';
import { formatTime, getDayName } from 'Utils/dateUtils';
import dayjs from 'Utils/dayjsUtil';
import { formatPrice } from 'Utils/gen';
import { getImgixImageUrl } from 'Utils/imageUtils';
import { read, write } from 'Utils/localStorageUtils';
import {
	getCancellationPolicyContent,
	getFormattedValidUntilDate,
	getTourCityCode,
} from 'Utils/productUtils';
import { capitalizeFirstLetter } from 'Utils/stringUtils';
import { getPrefixedTourName } from 'Utils/tourUtils';
import {
	getApiString,
	getBaseUrl,
	getConversionTrackingParameterFromUrl,
	removePageQuery,
} from 'Utils/urlUtils';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	BOOKING_FLOW_STAGE,
	FIELD_NAME,
	FLEXIBLE_START_TIME,
	INSTANT_CHECKOUT_TOUR_IDS,
	ORDER_STATUS_API_POLLING_INTERVAL,
	ORDER_STATUS_TYPES,
	PAGE_TYPE,
	QUERY_PARAM,
	SORT_TYPE,
	VALIDITY_TYPES,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import TYPE_LABELS from 'Static/typography/labels';

const ProductConfirmWrapper = styled.div`
	padding-bottom: 2.4rem;

	.product-confirm-top {
		display: flex;
		justify-content: space-between;
		border-bottom: 1px dashed ${colors.GREY_DS.G6};
		margin: 0 2.4rem;

		.top-data {
			padding: 0;
		}

		.product-image-wrapper {
			flex-shrink: 0;
			margin: 2.4rem 0 0;

			img {
				width: 9.8rem;
				height: 6.2rem;
				border-radius: 0.4rem;
			}
		}
	}

	.ticket-details {
		margin: 0 1rem 0 0;

		.line-one {
			display: flex;
			flex-direction: column;
			margin-bottom: 0;

			.product-name {
				span {
					${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
				}
			}

			.price-right {
				margin-top: 1.6rem;
				display: flex;
				margin-bottom: 1.6rem;
				column-gap: 1.6rem;
				align-items: center;
				${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)};

				svg {
					height: 1.6rem;
					width: 1.6rem;
				}
			}
		}
	}

	.html-section {
		h2 {
			color: ${colors.GREY_DS.G2};
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
		}

		p {
			color: ${colors.GREY_DS.G2};
			${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
		}

		h3,
		p strong {
			color: ${colors.GREY_DS.G2};
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		}

		li {
			color: ${colors.GREY_DS.G2};
			${getFontDetailsByLabel(TYPE_LABELS.LIST_REGULAR)};
		}
	}

	.reservation-details-section {
		padding-bottom: 3.2rem;
		margin: 2rem 2.4rem 2.4rem;
		border-bottom: 1px solid ${colors.GREY_DS.G6};
	}

	.view-tickets-button {
		padding: 1.1rem 0 1.3rem;
		margin: 2rem 0 0;
		border-radius: 0.8rem;
		background-color: ${colors.PURPS};
		display: flex;
		justify-content: center;

		span {
			text-transform: capitalize;
			color: ${colors.WHITE};
			${getFontDetailsByLabel(TYPE_LABELS.BUTTON_BIG)};
		}
	}

	.pinned-section {
		padding: 0;
		margin: 1.2rem 0 0;

		.pinned-section-content span {
			${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
		}
	}

	.feed-container {
		margin-top: 2.8rem;

		.heading-container {
			margin: 0 2.4rem;
			padding: 0;
		}

		.heading h2 {
			text-transform: capitalize;
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
			margin-bottom: 1.6rem;
		}
	}

	.p-lr-20 {
		padding: 0 2.4rem;
	}

	.combo-tour-details-section {
		margin-bottom: 2.4rem;
	}

	.product-confirm-wrapper {
		background: white;
		padding-bottom: 6em;

		.product-confirm-top {
			margin-bottom: 0.4rem;
			position: relative;

			.dots-one {
				width: 100%;
				height: 100%;
				position: absolute;
				top: 0;
				pointer-events: none;
			}

			.top-data {
				display: flex;
				align-items: center;
				padding: 0 2.4rem;
			}

			.top-content {
				.ticket-details-heading {
					display: flex;
					align-items: center;
					margin-top: 1.8em;

					.ticket-icon {
						width: 5.3em;
						position: relative;
						height: 6.25em;

						svg {
							width: 100%;
							height: 100%;
						}

						.date-month-info {
							position: absolute;
							bottom: 0;
							height: 4.2em;
							text-align: center;
							width: 100%;

							.date {
								font-weight: 900;
								line-height: 1;
								color: ${colors.GREY_DS.G2};

								span {
									font-size: 2.5em;
									line-height: 1;
								}
							}

							.month {
								font-weight: 900;
								letter-spacing: 0.5px;
								text-align: center;
								color: ${colors.CHARCOAL};
								text-transform: uppercase;

								span {
									font-size: 1.1em;
									line-height: 1.09;
								}
							}
						}
					}

					.full-date-time {
						padding-left: 2em;

						.full-date {
							span {
								font-size: 1.3em;
								font-weight: 500;
								line-height: 1.46;
								color: ${colors.WHITE};
							}
						}

						.time {
							margin-top: 0.3em;

							span {
								font-size: 2.2em;
								font-weight: 900;
								line-height: 1;
								color: ${colors.WHITE};
							}
						}
					}
				}
			}
		}

		.link-to-booking {
			font-size: 1em;
			text-decoration: none;
		}

		.ticket-details {
			margin: 0 2.4rem;
			padding: 0 0 3.2rem;
		}

		.mobile-order-status-wrapper {
			padding: 3.2rem 0 0;
		}

		.pinned-section {
			display: flex;
			padding: 1em 2em 2em 2em;

			svg {
				width: 4em;
				margin-right: 1em;
				height: 2em;
			}

			.pinned-section-content {
				span {
					font-size: 1.4rem;
					line-height: 1.4;
					margin-bottom: 0;
					font-weight: 300;
				}

				.email {
					font-weight: 500;
				}
			}
		}

		.view-tickets-button {
			height: 4.8rem;
			margin: 2em;
			border: 1px solid @purps;
			background-color: @white;
			justify-content: center;
			display: flex;
			align-items: center;
			cursor: pointer;
			text-decoration: none;

			span {
				color: ${colors.PURPS};
				font-family: ${fonts.HALYARD.TEXT};
				font-size: 1.6rem;
				font-weight: 500;
				line-height: 22px;
			}
		}

		.tickets-link-border {
			border-bottom: 1px solid ${colors.GREY_DS.G6};
		}

		.ticket-details-section {
			display: flex;
			margin: 0 2.4rem 2rem;

			svg {
				width: 2em;
				margin-right: 1.3em;
				height: 2em;
				flex-shrink: 0;
			}

			.pinned-section-content {
				.title-ticket {
					font-size: 1.4em;
					font-weight: 600;
				}

				span {
					.html-content {
						p {
							font-size: 1.4rem;
							line-height: 1.4;
							margin-bottom: 0;
							font-weight: 300;
							margin-top: 0.2em;
						}
					}
				}
			}
		}

		.emoji-svg {
			width: 2rem;
			height: 2rem;
			margin: 0.05em 0 0 0.4em;
			position: absolute;
		}

		.payment-confirm {
			display: flex;
			justify-content: flex-start;
			padding: 3em 1em 0 2em;

			.cashback-svg,
			.payment-svg {
				margin-right: 1em;
				width: 2.8em;
				height: 2.8em;

				svg {
					width: 2.8rem;
					height: 2.8rem;
				}
			}

			.confirm-text {
				font-family: ${fonts.HALYARD.DISPLAY};
				font-size: 1.6em;
				font-weight: 600;
				color: #545454;
			}
		}

		.confirm-page-heading {
			.heading {
				font-weight: 600;
				font-family: ${fonts.HALYARD.DISPLAY};
				font-size: 2.4em !important;

				.heading-spacing {
					display: none;
				}
			}

			.heading-desc {
				font-size: 1.6em;
				margin: 0;
				font-weight: 300;
				line-height: 1.6em;
			}
		}

		.confirm-ticket-heading {
			margin-top: 0;
			display: inline-block;
			vertical-align: top;

			.heading {
				margin: 0;
				font-weight: 600;
				font-family: ${fonts.HALYARD.DISPLAY};
				font-size: 2.4em;
				line-height: 1.5em;

				.heading-spacing {
					display: none;
				}
			}

			.heading-desc {
				font-size: 1.6em;
				margin: 0;
				font-weight: 300;
				line-height: 1em;
			}
		}

		.feed-container {
			margin-top: 1.5em;

			.heading-container {
				display: flex;
				padding: 0 2rem;

				.heading {
					margin: 0 0 0.3em;
				}

				svg {
					margin: 0.9em 1.2em 0 0;
					width: 2.8em;
					height: 2.8em;
				}
			}

			.product-list-wrapper {
				margin-top: 2em;
			}

			.product-card-wrapper {
				border-radius: 4px;

				.product-image {
					border-radius: 4px 4px 0 0 !important;
				}
			}
		}
	}
	
	.pinned-section-content {
		.content-html {
			margin: 0 2rem;
		}
	}
	
	.confirm-ticket-heading .heading h2{
			margin: 0 2rem;
			color: ${colors.GREY_DS.G2};
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)};
			font-size: 2.4rem !important;
			margin-top: 1.2rem;
		}
	}
`;

const TopContent = styled.div`
	margin-top: 2.4rem;

	.small-title span {
		color: ${colors.GREY_DS.G2};
		${getFontDetailsByLabel(TYPE_LABELS.MISC_OVERLINE_LARGE)};
	}

	.ticket-details-heading {
		.full-date-time {
			.full-date span,
			.time span {
				color: ${colors.GREY_DS.G2} !important;
			}
		}
	}
`;

const TourSegment = styled.div`
	padding: 2.4rem 0;
	margin: 0 2.4rem;
	border-bottom: 1px dashed ${colors.GREY.E2};

	&:last-child {
		border-bottom-style: solid;
	}
`;

const TourName = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
	color: ${colors.GREY['44']};
	margin-bottom: 3.2rem;
`;

const TourSlotDetails = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_MEDIUM)};
	color: ${colors.GREY['44']};
	margin-bottom: 1.2rem;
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
	width: 100%;
	text-align: center;
	border: 1px solid ${colors.PURPS};
	box-sizing: border-box;
	border-radius: 0.8rem;
	padding: 1.1rem 0 1.3rem;
	margin: 2.4rem 0 0;
	cursor: pointer;

	&.combo-ticket-button span {
		text-transform: capitalize;
		color: ${colors.PURPS};
		${getFontDetailsByLabel(TYPE_LABELS.BUTTON_BIG)};
	}
`;

const TourValidityDetails = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_MEDIUM)};
	color: ${colors.GREY['44']};
	display: flex;
	align-items: center;
	margin-bottom: 1.2rem;

	svg {
		margin-right: 1.2rem;
	}
`;

type Props = {
	product?: any;
	pricing?: any;
	booking?: any;
	location?: any;
	params?: any;
	user?: any;
	host?: string;
	cookies?: any;
	currentCity?: any;
	currentCityCode?: string;
	isFetchingOrderStatusConfirmation?: boolean;
	orderStatusConfirmation?: any;
	fetchOrderStatusConfirmation: (...args: any[]) => any;
	ticketMap?: any;
	fetchTickets?: (...args: any[]) => any;
	fetchProductList?: (...args: any[]) => any;
	setBookingStage?: (...args: any[]) => any;
	fetchItineraryDetails?: (...args: any[]) => any;
	citiesMap?: any;
	city?: any;
	productTags?: any[];
};

type State = any;

class ConfirmationPage extends React.Component<Props, State> {
	state = {
		showAddToCalendarPopup: false,
		showShareExperiencePopup: false,
		storeHasData: false,
		fetchedOrderStatus: false,
		bookingLoadedFromApi: false,
		fetchedTickets: false,
	};

	componentDidMount() {
		const {
			// @ts-expect-error TS(2339): Property 'id' does not exist on type 'Readonly<Pro... Remove this comment to see the full error message
			id,
			booking,
			params: { lang, piid, instantCheckout },
			fetchItineraryDetails,
			// @ts-expect-error TS(2339): Property 'setInstantCheckoutType' does not exist o... Remove this comment to see the full error message
			setInstantCheckoutType,
			product,
			pricing,
		} = this.props;
		window.scrollTo(0, 0);
		if (booking) {
			const instantCheckoutToursFromLocalStorage = read(
				INSTANT_CHECKOUT_TOUR_IDS,
			);
			const isTourInstantCheckoutType =
				instantCheckoutToursFromLocalStorage &&
				instantCheckoutToursFromLocalStorage.includes(String(id));
			if (instantCheckout) {
				if (!isTourInstantCheckoutType) {
					write(
						INSTANT_CHECKOUT_TOUR_IDS,
						instantCheckoutToursFromLocalStorage
							? [...instantCheckoutToursFromLocalStorage, id]
							: [id],
					);
				}
				setInstantCheckoutType({ id });
			}
			if (instantCheckoutToursFromLocalStorage) {
				if (isTourInstantCheckoutType) {
					setInstantCheckoutType({ id });
				}
			}
		} else {
			this.setState({ bookingLoadedFromApi: true }, () => {
				// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
				fetchItineraryDetails({
					lang,
					piid,
					callback: this.onBookingStoreHydration,
				});
			});
		}

		if (booking && product && pricing) {
			this.setState({ storeHasData: true }, this.onPageLoad);
		}
	}

	componentDidUpdate() {
		const {
			booking,
			orderStatusConfirmation,
			ticketMap,
			fetchTickets,
			currentCityCode,
			product,
			pricing,
		} = this.props;

		if (!booking || !product || !pricing) return;

		const { storeHasData, fetchedTickets } = this.state;
		const {
			bookingResponse: { secureId, status: bookingStatus },
			stage,
		} = booking;
		const orderStatusText = getStatusText(
			orderStatusConfirmation,
			bookingStatus,
		);
		if (
			orderStatusText === ORDER_STATUS_TYPES.COMPLETED &&
			!ticketMap?.length &&
			!fetchedTickets &&
			!isCityExcludedFromViewingTickets(currentCityCode)
		) {
			this.setState({ fetchedTickets: true }, () =>
				// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
				fetchTickets({ secureId }),
			);
		}
		this.sendAnalyticsEvents();
		if (!storeHasData && stage === BOOKING_FLOW_STAGE.CONFIRMATION) {
			this.setState({ storeHasData: true }, this.onPageLoad);
		}
		if (
			orderStatusText === ORDER_STATUS_TYPES.COMPLETED ||
			orderStatusText === ORDER_STATUS_TYPES.CANCELLED
		) {
			window?.clearInterval((this as any).apiCallTimer);
		}
	}

	componentWillUnmount() {
		window?.clearInterval((this as any).apiCallTimer);
	}

	onBookingStoreHydration = () => {
		const { product, booking, pricing, params, location, setBookingStage } =
			this.props;
		const { bookingResponse } = booking;
		const { pricePayableClientCurrencyCode } = bookingResponse;
		setBookingFlowVariablesInDataLayer(
			product,
			pricing,
			pricePayableClientCurrencyCode,
		);
		handleBookingStage(booking, pricing, params, location, setBookingStage);
	};

	onPageLoad = () => {
		const {
			product,
			booking,
			fetchProductList,
			pricing,
			orderStatusConfirmation,
		} = this.props;
		const {
			bookingResponse: { id: itineraryId, status: bookingStatus },
			userFields,
		} = booking;
		const email = getUserEmailFromUserFields({ userFields });
		const orderStatusText = getStatusText(
			orderStatusConfirmation,
			bookingStatus,
		);
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		fetchProductList({
			cityCode: getTourCityCode(product),
			params: `sort-type=${SORT_TYPE.TRENDING}`,
		});
		if (
			orderStatusText !== ORDER_STATUS_TYPES.COMPLETED &&
			orderStatusText !== ORDER_STATUS_TYPES.CANCELLED
		) {
			this.startApiCallTimer(itineraryId);
		}
		// @ts-expect-error TS(2554): Expected 2 arguments, but got 1.
		const flowType = getAnalyticsFlowType(pricing);
		trackPageView({
			pageType: PAGE_TYPE.ORDER_CONFIRMATION,
			'Itinerary ID': itineraryId,
			'Flow Type': flowType,
		});
		sendVariableToDataLayer({
			name: 'customerEmail',
			value: email,
		});
		sendVariableToDataLayer({
			name: ANALYTICS_PROPERTIES.ITINERARY_ID,
			value: itineraryId,
		});
	};

	getProductList = () => (
		<div className='feed-container'>
			<div className='heading-container'>
				<Heading className='confirm-page-heading'>
					<h2>{strings.DPCP_HANDPICK_ACTIVIY.description}</h2>
				</Heading>
			</div>
			<RevampedProductCardGrid
				// @ts-expect-error TS(2769): No overload matches this call.
				productIds={(this.props as any).trendingProductIds}
				showCityName={false}
				showViewAllLink={false}
			/>
		</div>
	);

	getTourSlotDetails = (selectionState: any) => {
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

	getTourPax = (tourSelectionMap: any, tourGroupSize: any) => {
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

	getValidityDetails = ({ ticketValidity, creationDateTime }: any) => {
		const { ticketValidityType: validityType } = ticketValidity;

		return (
			<Conditional
				if={
					validityType === VALIDITY_TYPES.UNTIL_DATE ||
					(validityType === VALIDITY_TYPES.UNTIL_DAYS_FROM_PURCHASE &&
						creationDateTime)
				}
			>
				<TourValidityDetails>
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
				</TourValidityDetails>
			</Conditional>
		);
	};

	getTourDetailsSection = () => {
		const { booking, pricing, product, ticketMap } = this.props;
		const {
			selectedVariantId,
			comboSelections,
			bookingResponse,
			itineraryDetails,
		} = booking;
		const { id: itineraryId } = bookingResponse;
		const { ticketValidity: ticketValidityMap } =
			itineraryDetails ?? bookingResponse;
		const { bookings } = itineraryDetails ?? bookingResponse;
		const { creationDateTime } = bookings?.[0] ?? {};
		const { variants } = product;
		const isCombo =
			isComboVariant(pricing, selectedVariantId) ||
			comboSelections?.length > 1;

		if (!isCombo) return null;

		const tourIds = Object.keys(comboSelections);
		const variant = variants.find((variant: any) =>
			variant?.tours?.some((tour: any) =>
				tourIds.includes(String(tour?.id)),
			),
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
						{this.getTourSlotDetails(selectionState)}
					</TourSlotDetails>
					{this.getValidityDetails({
						ticketValidity,
						creationDateTime,
					})}
					<TourPax>
						<PaxSvgNew />
						{this.getTourPax(tourSelectionMap, tourGroupSize)}
					</TourPax>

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

	getTopContent = () => {
		const { booking, pricing } = this.props;
		const {
			bookingId,
			bookingResponse,
			selectedVariantId,
			comboSelections,
		} = booking;
		const { uiOrderId } = bookingResponse;
		const isCombo =
			isComboVariant(pricing, selectedVariantId) ||
			comboSelections?.length > 1;

		return (
			<TopContent className='top-content'>
				<div className='small-title'>
					<LSpan>
						{isCombo ? strings.ITINERARY_ID : strings.BOOKING_ID}
						&nbsp;
						{isCombo ? uiOrderId : bookingId}
					</LSpan>
				</div>
			</TopContent>
		);
	};

	getTicketButton = (
		orderStatusConfirmation: any,
		ticketUrl: any,
		email: any,
		bookingStatus: any,
		itineraryId: any,
	) =>
		getStatusText(orderStatusConfirmation, bookingStatus) ===
			ORDER_STATUS_TYPES.COMPLETED && ticketUrl ? (
			<div
				className='view-tickets-button'
				onClick={() => handleViewTickets(ticketUrl, itineraryId)}
			>
				<LSpan>{strings.VIEW_TICKETS.toLowerCase()}</LSpan>
			</div>
		) : (
			<div className='pinned-section'>
				<PinIconSvg />
				<div className='pinned-section-content'>
					<LSpan>{strings.CNFCM_THIS_IS_NOT_FINAL_TICKET}</LSpan>
					&nbsp;
					<span className='email'>{email}</span>
				</div>
			</div>
		);

	getTicketDetailsSection = () => {
		const { product, booking } = this.props;
		const { name: productName, currency } = product;
		const { bookingResponse } = booking;
		const {
			pricePayableClientCurrencyAmount,
			pricePayableClientCurrencySymbol,
		} = bookingResponse;
		const breakup = getBreakupObject(booking);
		const pricePayable =
			getPricePayable(breakup) || pricePayableClientCurrencyAmount;
		const { localSymbol, precision } = currency;
		const currencyPrefix = pricePayableClientCurrencySymbol || localSymbol;
		const price = formatPrice(pricePayable, {
			localSymbol: currencyPrefix,
			precision,
		});
		return (
			<div className='ticket-details'>
				<div className='line-one'>
					<div className='product-name'>
						<span>{productName}</span>
					</div>
					<div className='price-right'>
						{price}
						{this.showViewBooking ? <RightArrowIconSvg /> : null}
					</div>
				</div>
			</div>
		);
	};

	sendAnalyticsEvents = () => {
		const { booking, product, pricing, orderStatusConfirmation, location } =
			this.props;
		const { fetchedOrderStatus } = this.state;
		const {
			bookingResponse: {
				id: itineraryId,
				status: bookingStatus,
				pricePayableUsd,
				pricePayable,
			},
		} = booking;
		const { storeHasData } = this.state;
		const shouldTrackConversion =
			getConversionTrackingParameterFromUrl(location);
		const orderStatus = getStatusText(
			orderStatusConfirmation,
			bookingStatus,
		);
		if (
			orderStatus !== ORDER_STATUS_TYPES.UNCAPTURED &&
			!fetchedOrderStatus &&
			storeHasData &&
			shouldTrackConversion
		) {
			this.setState(
				{
					fetchedOrderStatus: true,
				},
				() => {
					trackConversion({
						product,
						pricePayableUsd,
						itineraryId,
						booking,
						pricing,
						pricePayable,
					});
					trackOrderCompletion({
						booking,
						pricing,
						product,
					});
					trackLiveChatSales(booking, true);
				},
			);
			notify.show('Booking Successful', 'success', 3000);
			removePageQuery(QUERY_PARAM.TRACK_CONVERSION);
		}
	};

	addToCalendar = () => this.setState({ showAddToCalendarPopup: true });

	shareExperience = () => this.setState({ showShareExperiencePopup: true });

	startApiCallTimer = (itineraryId: any) => {
		(this as any).apiCallTimer = setInterval(() => {
			this.props.fetchOrderStatusConfirmation(itineraryId);
		}, ORDER_STATUS_API_POLLING_INTERVAL);
	};

	showViewBooking = !!this.props.user;

	render() {
		const {
			storeHasData,
			showShareExperiencePopup,
			showAddToCalendarPopup,
		} = this.state;

		if (!storeHasData) {
			return <PageLoader />;
		}

		const {
			booking,
			product,
			pricing,
			params,
			orderStatusConfirmation,
			ticketMap,
			// @ts-expect-error TS(2339): Property 'lang' does not exist on type 'Readonly<P... Remove this comment to see the full error message
			lang,
			citiesMap,
			// @ts-expect-error TS(2339): Property 'currenciesMap' does not exist on type 'R... Remove this comment to see the full error message
			currenciesMap,
			currentCity,
			user,
			cookies,
			host,
			productTags,
		} = this.props;
		const {
			faq,
			ticketDeliveryInfo,
			inclusions,
			exclusions,
			additionalInfo,
			confirmedTicketInfo,
			name: productName,
			imageUploads: productImages,
		} = product;
		const ticketInfo = confirmedTicketInfo || ticketDeliveryInfo;
		const {
			id,
			userFields,
			bookingResponse,
			selectedVariantId,
			comboSelections,
			itineraryDetails,
		} = booking;
		const {
			cancellationPolicy: cancellationPolicyMap = {},
			reschedulePolicy: reschedulePolicyMap = {},
			ticketValidity: ticketValidityMap,
		} = itineraryDetails ?? bookingResponse;
		const [ticketValidityBookingId, ticketValidity] =
			getStrictestTicketValidity({
				ticketValidityMap,
			});
		const [cancellationPolicyBookingId, cancellationPolicy] =
			getStrictestPolicy({
				policyMap: cancellationPolicyMap,
				isCancellationPolicy: true,
			});
		const [reschedulePolicyBookingId, reschedulePolicy] =
			getStrictestPolicy({
				policyMap: reschedulePolicyMap,
			});
		const emailIndex = userFields?.[0].findIndex(
			(field: any) => field?.name === FIELD_NAME.EMAIL,
		);
		const email = userFields?.[0]?.[emailIndex]?.value;
		const {
			id: itineraryId,
			freeTourInfo,
			status: bookingStatus,
		} = bookingResponse;
		const event = getEventDetails({ product, pricing, booking, citiesMap });
		const shareUrl = `${getBaseUrl()}/${getApiString(lang)}/e-${id}/`;
		const disableTranslate = shouldDisableTranslate({ product, params });
		const isCombo =
			isComboVariant(pricing, selectedVariantId) ||
			comboSelections?.length > 1;
		const productImage = productImages[0]?.url;
		const imageUrl = productImage && getImgixImageUrl(productImage);

		const bookingIdForPolicyContent = getCorrectBookingIdForPolicyContent({
			cancellationPolicyBookingId,
			reschedulePolicyBookingId,
			ticketValidityBookingId,
			cancellationPolicy,
			reschedulePolicy,
		});
		const cancellationPolicyContent = getCancellationPolicyContent({
			cancellationPolicy,
			reschedulePolicy,
			ticketValidity,
			isBookingFlow: true,
			booking,
			bookingId: bookingIdForPolicyContent,
		});

		return (
			<ProductConfirmWrapper className=' product-confirm-wrapper'>
				<div className='product-confirm-top'>
					<div>
						<div>
							<div className='top-data'>
								{this.getTopContent()}
							</div>
						</div>
						{this.getTicketDetailsSection()}
					</div>
					<div className='product-image-wrapper'>
						<Image
							alt={productName}
							src={imageUrl}
							height={62}
							width={98}
						/>
					</div>
				</div>

				<Conditional if={isCombo}>
					<div className='combo-tour-details-section'>
						{this.getTourDetailsSection()}
					</div>
				</Conditional>

				<Conditional if={!isCombo}>
					<div className='reservation-details-section'>
						<VoucherConfirmation
							booking={booking}
							product={product}
							pricing={pricing}
							showViewBooking={false}
							params={params}
							ticketMap={ticketMap}
							currenciesMap={currenciesMap}
						/>
					</div>
				</Conditional>
				{getStatusText(orderStatusConfirmation, bookingStatus) !==
				ORDER_STATUS_TYPES.COMPLETED ? (
					<div className='mobile-order-status-wrapper'>
						<OrderStatusSection
							orderStatusText={getStatusText(
								orderStatusConfirmation,
								bookingStatus,
							)}
							// @ts-expect-error TS(2322): Type '{ orderStatusText: any; email: any; classNam... Remove this comment to see the full error message
							email={email}
							className='from-confirmation-page'
						/>
					</div>
				) : null}

				<Conditional if={freeTourInfo?.id}>
					<FreeTourSection
						freeTourInfo={freeTourInfo}
						currentCity={currentCity}
						itineraryId={itineraryId}
					/>
				</Conditional>
				<Heading className='confirm-ticket-heading'>
					<h2>{strings.DPCP_HOW_IT_WORKS}</h2>
				</Heading>

				<Conditional if={ticketInfo}>
					<div className='ticket-details-section'>
						<div className='pinned-section-content'>
							<HtmlSection
								// @ts-expect-error TS(2322): Type '{ htmlContent: any; disableTranslate: boolea... Remove this comment to see the full error message
								htmlContent={ticketInfo}
								disableTranslate={disableTranslate}
							/>
							<br />
						</div>
					</div>
				</Conditional>

				<Conditional if={faq}>
					<div className='p-lr-20'>
						<ReadMoreBox height={350}>
							<HtmlSection
								// @ts-expect-error TS(2322): Type '{ htmlContent: any; disableTranslate: boolea... Remove this comment to see the full error message
								htmlContent={faq}
								disableTranslate={disableTranslate}
							/>
						</ReadMoreBox>
					</div>
				</Conditional>
				{inclusions || exclusions ? (
					<div className='incl-excl-wrapper p-lr-20'>
						{inclusions ? (
							<ReadMoreBox height={1000}>
								<div className='incl-wrapper'>
									<HtmlSection
										// @ts-expect-error TS(2322): Type '{ heading: any; htmlContent: any; disableTra... Remove this comment to see the full error message
										heading={strings.PP_HEADING_INCLUSIONS}
										htmlContent={inclusions}
										disableTranslate={disableTranslate}
									/>
								</div>
							</ReadMoreBox>
						) : null}
						{exclusions ? (
							<ReadMoreBox height={1000}>
								<div className='excl-wrapper'>
									<HtmlSection
										// @ts-expect-error TS(2322): Type '{ heading: any; htmlContent: any; disableTra... Remove this comment to see the full error message
										heading={strings.PP_HEADING_EXCLUSIONS}
										htmlContent={exclusions}
										disableTranslate={disableTranslate}
									/>
								</div>
							</ReadMoreBox>
						) : null}
					</div>
				) : null}

				<Conditional if={additionalInfo}>
					<div className='p-lr-20'>
						<ReadMoreBox height={200}>
							<HtmlSection
								// @ts-expect-error TS(2322): Type '{ heading: any; htmlContent: any; disableTra... Remove this comment to see the full error message
								heading={strings.PP_HEADING_ADD_INFO}
								htmlContent={additionalInfo}
								disableTranslate={disableTranslate}
							/>
						</ReadMoreBox>
					</div>
				</Conditional>

				<Conditional if={cancellationPolicyContent}>
					<div className='p-lr-20'>
						<ReadMoreBox height={1000}>
							<HtmlSection
								// @ts-expect-error TS(2322): Type '{ htmlContent: string; disableTranslate: boo... Remove this comment to see the full error message
								htmlContent={cancellationPolicyContent}
								disableTranslate={disableTranslate}
							/>
						</ReadMoreBox>
					</div>
				</Conditional>
				<div>
					<CashbackSection
						// @ts-expect-error TS(2769): No overload matches this call.
						product={product}
						booking={booking}
						user={user}
						cookies={cookies}
						host={host}
					/>
					{this.getProductList()}
				</div>
				<PopUpFooter visible={showShareExperiencePopup}>
					<ShareExperience
						onClose={() =>
							this.setState({ showShareExperiencePopup: false })
						}
						shareUrl={shareUrl}
					/>
				</PopUpFooter>
				<PopUpFooter visible={showAddToCalendarPopup}>
					<AddToCalendar
						onClose={() =>
							this.setState({ showAddToCalendarPopup: false })
						}
						event={event}
					/>
				</PopUpFooter>
				<DownloadSection />
				<WhyHeadoutStrip />
			</ProductConfirmWrapper>
		);
	}
}

const ConfirmationScreen = withCookies(
	withRouter(connect(mapStateToProps, mapDispatchToProps)(ConfirmationPage)),
);

export default ConfirmationScreen;
