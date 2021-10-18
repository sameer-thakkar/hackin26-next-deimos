import React from 'react';
import PropTypes from 'prop-types';
import { List } from 'immutable';
import { connect } from 'react-redux';
import Router, { withRouter } from 'next/router';
import withCookies from 'HOC/withCookies';
import styled from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';
import moment from 'moment';
import LazyImage from 'Components/common/lazyImage';
import Heading from 'Components/common/heading';
import ProductCardGrid from 'Components/mobile/productCardGrid';
import { formatPrice } from 'Utils/gen';
import { getBreakupObject, getPricePayable } from 'Utils/breakupUtils';
import OrderStatusSection from 'Components/mobile/orderStatusSection';
import {
	getApiString,
	getBaseUrl,
	getConversionTrackingParameterFromUrl,
	removePageQuery,
} from 'Utils/urlUtils';
import SafeBanner from 'Components/common/safeBanner';
import FreeTourSection from 'Components/mobile/freeTourSection';
import { capitalizeFirstLetter } from 'Utils/stringUtils';
import {
	getConstructedDateTimeData,
	getPeopleDisplayDescription,
	getTicketDescription as getTicketDescriptionfromBookingUtils,
	getTourSelectionState,
	getUserEmailFromUserFields,
	updateBookingDateTimezone,
} from 'Utils/bookingUtils';
import PopUpFooter from 'Components/mobile/popUpFooter';
import ShareExperience from 'Components/mobile/shareExperience';
import AddToCalendar from 'Components/mobile/addToCalendar';
import {
	BOOKING_FLOW_STAGE,
	FIELD_NAME,
	FLEXIBLE_START_TIME,
	INSTANT_CHECKOUT_TOUR_IDS,
	ORDER_STATUS_API_POLLING_INTERVAL,
	ORDER_STATUS_TYPES,
	PAGE_TYPE,
	QUERY_PARAM,
	SAFETY_BANNERS_TYPE,
	SORT_TYPE,
} from 'Constants/constants';
import ReadMoreBox from 'Components/common/readMoreBox';
import HtmlSection from 'Components/common/htmlSection';
import { strings } from 'Constants/strings';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import PageLoader from 'Components/common/pageLoader';
import {
	getAnalyticsFlowType,
	getQueryStringFromObject,
	isCityExcludedFromViewingTickets,
	isComboVariant,
	isSeatmap,
} from 'Utils/bookingFlowUtils';
import Conditional from 'Components/common/conditional';
import {
	getTourCityCode,
	isDigitalExperienceProduct as isDigitalExperienceProductfromProductUtils,
	isSafetyDetailsExists,
} from 'Utils/productUtils';
import CashbackSection from 'Components/common/cashbackSection';
import { isBroadwayBTTFProduct } from 'Utils/categoryUtils';
import {
	getEventDetails,
	getStatusText,
	handleBookingStage,
	handleViewTickets,
	mapDispatchToProps,
	mapStateToProps,
	shouldDisableTranslate,
	showNonExperiencesConfirmationPage,
	trackLiveChatSales,
} from 'Utils/confirmationScreen';
import {
	sendVariableToDataLayer,
	setBookingFlowVariablesInDataLayer,
	trackConversion,
	trackOrderCompletion,
	trackPageView,
} from 'Utils/analytics';
import {
	getPeopleDescription,
	getTicketDescription as getTicketDescriptionfromSeatmapUtils,
} from 'Utils/seatmapUtils';
import { notify } from 'Components/common/notify';
import NonExperienceConfirmationPage from '../common/nonExperienceConfirmationPage';
import DownloadSection from 'Components/mobile/downloadSection';
import WhyHeadoutStrip from 'Components/mobile/whyHeadoutStrip';
import {
	formatTime,
	getDayName,
	getLocalTimezone,
	getLocalTimezoneSuffix,
} from 'Utils/dateUtils';
import {
	getSafetyBannerDescription,
	getSafetyBannerHeading,
} from 'Utils/safetyLabelUtils';

import {
	PinIconSvg,
	RightArrowIconSvg,
	CalendarSvgNew,
	PaxSvgNew,
} from 'Assets/svg/product';
import { DotsIllustrationOneSvg } from 'Assets/svg/mobile/needToKnow';
import { productStore, similarProductStore } from 'Reducers/product';
import { productList } from 'Reducers/productList';
import { bookings, checkoutExtraInformation, seatSVGs } from 'Reducers/booking';
import { paymentCard } from 'Reducers/paymentCard';
import { fetchingStatus } from 'Reducers/fetch';
import {
	orderDetails,
	orderList,
	orderStatusConfirmation,
} from 'Reducers/order';
import { paymentGatewayStore } from 'Reducers/paymentGateway';
import { ticketStore } from 'Reducers/ticket';
import { pricingStore } from 'Reducers/pricing';
import { slotsStore } from 'Reducers/slots';
import { applePayStore } from 'Reducers/applePay';
import { thunkErrorStore } from 'Reducers/thunkErrors';
import { ugcUploads } from 'Reducers/ugcUploads';
import { userGeoLocation } from 'Reducers/userGeoLocation';
import { selectedSeatsValidationDetails } from 'Reducers/selectedSeatsValidation';
import { discountedFutures } from 'Reducers/discountedFutures';
import { creditsDiscountedSlabs } from 'Reducers/creditsDiscountedSlabs';
import { withReducers } from 'Store/injectReducers';
import { read, write } from 'Utils/localStoreUtils';
import { getPrefixedTourName } from 'Utils/tourUtils';
import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';
import VoucherConfirmation from 'Components/common/voucherConfirmation';
import { getImgixImageUrl } from 'Utils/imageUtils';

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
				${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)};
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
		}
	}

	.p-lr-20 {
		padding: 0 2.4rem;
	}

	.combo-tour-details-section {
		margin-bottom: 2.4rem;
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

class ConfirmationPage extends React.Component {
	static propTypes = {
		product: PropTypes.object,
		pricing: PropTypes.object,
		booking: PropTypes.object,
		location: PropTypes.object,
		params: PropTypes.object,
		user: PropTypes.object,
		host: PropTypes.string,
		cookies: PropTypes.object,
		currentCity: PropTypes.object,
		currentCityCode: PropTypes.string,
		isFetchingOrderStatusConfirmation: PropTypes.bool,
		orderStatusConfirmation: PropTypes.object,
		fetchOrderStatusConfirmation: PropTypes.func.isRequired,
		ticketMap: PropTypes.object,
		fetchTickets: PropTypes.func,
		fetchProductList: PropTypes.func,
		setBookingStage: PropTypes.func,
		fetchItineraryDetails: PropTypes.func,
		trendingProductIds: PropTypes.instanceOf(List),
		citiesMap: PropTypes.object,
		city: PropTypes.object,
		productTags: PropTypes.array,
		isSelfCreditProduct: PropTypes.bool,
		isGiftCreditProduct: PropTypes.bool,
		isDiscountedFutureProduct: PropTypes.bool,
	};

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
			id,
			booking,
			params: { lang, piid, instantCheckout },
			fetchItineraryDetails,
			setInstantCheckoutType,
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
			this.setState({ storeHasData: true }, this.onPageLoad);
		} else {
			this.setState({ bookingLoadedFromApi: true }, () => {
				fetchItineraryDetails(lang, piid, this.onBookingStoreHydration);
			});
		}
	}

	componentDidUpdate() {
		const {
			booking,
			orderStatusConfirmation,
			ticketMap,
			fetchTickets,
			currentCityCode,
		} = this.props;

		if (!booking) return;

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
			!ticketMap?.size &&
			!fetchedTickets &&
			!isCityExcludedFromViewingTickets(currentCityCode)
		) {
			this.setState({ fetchedTickets: true }, () =>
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
			window?.clearInterval(this.apiCallTimer);
		}
	}

	componentWillUnmount() {
		window?.clearInterval(this.apiCallTimer);
	}

	onBookingStoreHydration = () => {
		const {
			product,
			booking,
			pricing,
			params,
			location,
			setBookingStage,
		} = this.props;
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
		const flowType = getAnalyticsFlowType(pricing);
		trackPageView({
			pageType: PAGE_TYPE.ORDER_CONFIRMATION,
			'Flow Type': flowType,
		});
		sendVariableToDataLayer({
			name: 'customerEmail',
			value: email,
		});
	};

	getProductList = () => (
		<div className='feed-container'>
			<div className='heading-container'>
				<Heading className='confirm-page-heading'>
					<h2>{strings.DPCP_HANDPICK_ACTIVIY.description}</h2>
				</Heading>
			</div>
			<ProductCardGrid
				productIds={this.props.trendingProductIds}
				showCityName={false}
				showViewAllLink={false}
			/>
		</div>
	);

	getTourSlotDetails = selectionState => {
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

	getTourPax = (tourSelectionMap, tourGroupSize) => {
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

	getTourDetailsSection = () => {
		const { booking, pricing, product, ticketMap } = this.props;
		const { selectedVariantId, comboSelections } = booking;
		const { variants } = product;
		const isCombo =
			isComboVariant(pricing, selectedVariantId) ||
			comboSelections?.size > 1;

		if (!isCombo) return null;

		const tourIds = comboSelections.keySeq().toArray();
		const variant = variants.find(variant =>
			variant
				.get('tours')
				?.some(tour => tourIds.includes(String(tour.get('id')))),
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
					<BookingId>
						{strings.BOOKING_ID}: {bookingId}
					</BookingId>
					<TourName>{getPrefixedTourName(tour)}</TourName>
					<TourSlotDetails>
						<CalendarSvgNew />
						{this.getTourSlotDetails(selectionState)}
					</TourSlotDetails>
					<TourPax>
						<PaxSvgNew />
						{this.getTourPax(tourSelectionMap, tourGroupSize)}
					</TourPax>
					<Conditional if={ticketUrl}>
						<TicketButton
							className='combo-ticket-button'
							onClick={() => handleViewTickets(ticketUrl)}
						>
							<LSpan>{strings.VIEW_TICKETS.toLowerCase()}</LSpan>
						</TicketButton>
					</Conditional>
				</TourSegment>
			);
		});
	};

	getTopContent = () => {
		const {
			booking,
			pricing,
			product,
			params: { instantCheckout: instantCheckoutParam },
		} = this.props;
		const { bookingLoadedFromApi } = this.state;
		const {
			bookingId,
			bookingResponse,
			instantCheckout,
			selectedVariantId,
			comboSelections,
		} = booking;
		const { uiOrderId } = bookingResponse;
		const isCombo =
			isComboVariant(pricing, selectedVariantId) ||
			comboSelections?.size > 1;
		const isDigitalExperienceProduct = isDigitalExperienceProductfromProductUtils(
			product,
		);
		const timezoneSuffix = isDigitalExperienceProduct
			? getLocalTimezoneSuffix()
			: '';
		const targetTimezone = getLocalTimezone();
		const finalBooking =
			isDigitalExperienceProduct && bookingLoadedFromApi
				? updateBookingDateTimezone({
						booking,
						targetTimezone,
				  })
				: booking;
		const constructedDateTimeData =
			!isCombo && getConstructedDateTimeData(finalBooking, pricing);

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
		orderStatusConfirmation,
		ticketUrl,
		email,
		bookingStatus,
	) =>
		getStatusText(orderStatusConfirmation, bookingStatus) ===
			ORDER_STATUS_TYPES.COMPLETED && ticketUrl ? (
			<div
				className='view-tickets-button'
				onClick={() => handleViewTickets(ticketUrl)}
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
		const { product, pricing, booking } = this.props;
		const { name: productName, currency } = product;
		const { bookingResponse } = booking;
		const {
			pricePayableClientCurrencyAmount,
			pricePayableClientCurrencySymbol,
		} = bookingResponse;
		const isSeatmapProduct = isSeatmap(pricing);
		const ticketDesc = isSeatmapProduct
			? getTicketDescriptionfromSeatmapUtils(booking, pricing)
			: getTicketDescriptionfromBookingUtils(booking, pricing);
		const peopleDisplayDesc = isSeatmapProduct
			? getPeopleDescription(booking)
			: getPeopleDisplayDescription(booking);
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
		const {
			booking,
			product,
			pricing,
			orderStatusConfirmation,
			location,
		} = this.props;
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
		const shouldTrackConversion = getConversionTrackingParameterFromUrl(
			location,
		);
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

	startApiCallTimer = itineraryId => {
		this.apiCallTimer = setInterval(() => {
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
			lang,
			citiesMap,
			currentCity,
			user,
			cookies,
			host,
			productTags,
			countryCode,
		} = this.props;
		const {
			faq,
			cancellation,
			ticketDeliveryInfo,
			inclusions,
			exclusions,
			additionalInfo,
			confirmedTicketInfo,
			allTags,
			name: productName,
			imageUploads: productImages,
		} = product;
		const ticketInfo = confirmedTicketInfo || ticketDeliveryInfo;
		const {
			id,
			bookingId,
			userFields,
			bookingResponse,
			stage,
			selectedVariantId,
			comboSelections,
		} = booking;
		const emailIndex = userFields
			.get(0)
			.findIndex(field => field.get('name') === FIELD_NAME.EMAIL);
		const email = userFields.getIn([0, emailIndex, 'value']);
		const {
			id: itineraryId,
			freeTourInfo,
			status: bookingStatus,
		} = bookingResponse;
		const event = getEventDetails({ product, pricing, booking, citiesMap });
		const shareUrl = `${getBaseUrl()}/${getApiString(lang)}/e-${id}/`;
		const disableTranslate = shouldDisableTranslate({ product, params });
		const isBroadwayProduct = isBroadwayBTTFProduct(id);
		const ticketUrl = ticketMap?.get(String(bookingId))?.get('url');
		const isCombo =
			isComboVariant(pricing, selectedVariantId) ||
			comboSelections?.size > 1;

		if (showNonExperiencesConfirmationPage(productTags)) {
			if (user) {
				Router.replace(
					`/profile/[profileTypePage]?${getQueryStringFromObject({
						profileTypePage: 'credits',
					})}`,
					`/profile/credits?${getQueryStringFromObject({
						profileTypePage: 'credits',
					})}`,
				);

				return null;
			}
			return (
				<NonExperienceConfirmationPage
					booking={booking}
					isConfirmationStage={
						stage === BOOKING_FLOW_STAGE.CONFIRMATION
					}
					productTags={productTags}
					user={user}
				/>
			);
		}

		const safetyBannerDescription = getSafetyBannerDescription({
			countryCode,
			type: SAFETY_BANNERS_TYPE.EXPERIENCE_PAGE,
		});
		const safetyBannerHeading = getSafetyBannerHeading(countryCode);
		const productImage = productImages.toJS()[0].url;
		const imageUrl = getImgixImageUrl(productImage);

		return (
			<ProductConfirmWrapper className='product-page-wrapper product-confirm-wrapper'>
				<div className='product-confirm-top'>
					<div>
						<div>
							<DotsIllustrationOneSvg className='dots-one' />
							<div className='top-data'>
								{this.getTopContent()}
							</div>
						</div>
						{this.getTicketDetailsSection()}
					</div>
					<div className='product-image-wrapper'>
						<LazyImage
							alt={productName}
							url={imageUrl}
							height={62}
							width={98}
						/>
					</div>
				</div>
				{!isBroadwayProduct &&
				getStatusText(orderStatusConfirmation, bookingStatus) !==
					ORDER_STATUS_TYPES.COMPLETED ? (
					<div className='mobile-order-status-wrapper'>
						<OrderStatusSection
							orderStatusText={getStatusText(
								orderStatusConfirmation,
								bookingStatus,
							)}
							email={email}
							className='from-confirmation-page'
						/>
					</div>
				) : null}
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
						/>
						<Conditional if={!isBroadwayProduct && !isCombo}>
							{this.getTicketButton(
								orderStatusConfirmation,
								ticketUrl,
								email,
								bookingStatus,
							)}
						</Conditional>
					</div>
				</Conditional>
				<Conditional if={isSafetyDetailsExists(allTags)}>
					<div className='safe-banner-wrapper'>
						<SafeBanner
							isMobile
							type={SAFETY_BANNERS_TYPE.EXPERIENCE_PAGE}
							heading={safetyBannerHeading}
							description={safetyBannerDescription}
						/>
					</div>
				</Conditional>
				{freeTourInfo?.get('id') ? (
					<FreeTourSection
						freeTourInfo={freeTourInfo}
						currentCity={currentCity}
						itineraryId={itineraryId}
					/>
				) : null}
				{ticketInfo ? (
					<div className='ticket-details-section'>
						<div className='pinned-section-content'>
							<HtmlSection
								htmlContent={ticketInfo}
								disableTranslate={disableTranslate}
							/>
							<br />
						</div>
					</div>
				) : null}
				{!isBroadwayProduct && faq ? (
					<div className='p-lr-20'>
						<ReadMoreBox height={350}>
							<HtmlSection
								htmlContent={faq}
								disableTranslate={disableTranslate}
							/>
						</ReadMoreBox>
					</div>
				) : null}
				{inclusions || exclusions ? (
					<div className='incl-excl-wrapper p-lr-20'>
						{inclusions ? (
							<ReadMoreBox height={1000}>
								<div className='incl-wrapper'>
									<HtmlSection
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
										heading={strings.PP_HEADING_EXCLUSIONS}
										htmlContent={exclusions}
										disableTranslate={disableTranslate}
									/>
								</div>
							</ReadMoreBox>
						) : null}
					</div>
				) : null}
				{!isBroadwayProduct && additionalInfo ? (
					<div className='p-lr-20'>
						<ReadMoreBox height={200}>
							<HtmlSection
								heading={strings.PP_HEADING_ADD_INFO}
								htmlContent={additionalInfo}
								disableTranslate={disableTranslate}
							/>
						</ReadMoreBox>
					</div>
				) : null}
				{!isBroadwayProduct && cancellation ? (
					<div className='p-lr-20'>
						<ReadMoreBox height={1000}>
							<HtmlSection
								htmlContent={cancellation}
								disableTranslate={disableTranslate}
							/>
						</ReadMoreBox>
					</div>
				) : null}
				<div>
					<CashbackSection
						product={product}
						booking={booking}
						city={currentCity}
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

const reducers = {
	productStore,
	productList,
	bookings,
	paymentCard,
	seatSVGs,
	fetchingStatus,
	similarProductStore,
	orderList,
	orderDetails,
	orderStatusConfirmation,
	paymentGatewayDetails: paymentGatewayStore,
	ticketStore,
	pricingStore,
	slotsStore,
	applePayStore,
	checkoutExtraInformation,
	thunkErrorStore,
	ugcUploads,
	userGeoLocation,
	selectedSeatsValidationDetails,
	discountedFutures,
	creditsDiscountedSlabs,
};

const ConfirmationScreen = withReducers(
	withCookies(
		withRouter(
			connect(mapStateToProps, mapDispatchToProps)(ConfirmationPage),
		),
	),
	reducers,
);

export default ConfirmationScreen;
