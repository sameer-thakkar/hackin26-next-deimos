import { browserHistory } from 'react-router';
import ProductUtils from './productUtils';
import Analytics from './analytics';
import ImageUtils from './imageUtils';
import { List } from 'immutable';
import StateUtils from './stateUtils';
import liveChatSalesTracker from 'Utils/liveChatSalesTracker';
import { setBookingStage } from 'Actions/booking';
import { fetchProductList } from 'Thunks/productList';
import { fetchTickets } from 'Thunks/ticket';
import { fetchItineraryDetails } from 'Thunks/itinerary';
import { getBookingFlowUrl, getCurrentBookingStage } from './bookingFlowUtils';
import BookingUtils from './bookingUtils';
import {
	BOOKING_FLOW_STAGE,
	INVENTORY_TYPE,
	MICROAUTH_STATUS,
	SORT_TYPE,
} from 'Constants/constants';
import PricingUtils from './pricingUtils';
import { getPricePayableUsd } from 'Utils/breakupUtils';
import { getWebPathString } from 'Utils/urlUtils';
import { fetchOrderStatusConfirmation } from 'Thunks/order';

const getEventDetails = ({ product, pricing, booking, citiesMap }) => {
	const { name: productName, startLocation } = product;
	const ticketDesc = BookingUtils.getTicketDescription(booking, pricing);
	const peopleDesc = BookingUtils.getPeopleDescription(booking);
	const timeZone = citiesMap.getIn([
		ProductUtils.getTourCityCode(product),
		'timeZone',
	]);
	const duration = booking.getIn(['bookingResponse', 'duration']);
	const startDate = booking.getIn(['bookingResponse', 'inventoryLocalDate']);
	const startTime = booking.getIn(['bookingResponse', 'inventoryLocalTime']);
	const tourId = booking.get('selectedTourId');
	// For no tour id events considering them in FIXED_START_FLEXIBLE_DURATION
	let inventoryType = INVENTORY_TYPE.FIXED_START_FLEXIBLE_DURATION;
	// Handle case of embedded seat maps - if no variant selected then simple return the time.
	if (tourId) {
		const tour = PricingUtils.getTour(pricing, tourId);
		inventoryType = tour.get('inventoryType');
	}
	return {
		title: productName,
		description: `${ticketDesc || productName}, ${peopleDesc}`,
		location: BookingUtils.getAddressLine(startLocation),
		startDate,
		startTime,
		timeZone,
		duration,
		inventoryType,
	};
};

const getProductImage = ({ product }) => {
	const imageUrl = ProductUtils.getPrimaryImageUrl(product);
	return ImageUtils.getImgixImageUrlFixed(imageUrl, 400, 300, 30);
};

const getStatusText = (orderStatusConfirmation, bookingStatus = null) => {
	if (orderStatusConfirmation) {
		return orderStatusConfirmation.get('orderStatus');
	}
	return bookingStatus;
};

const handleViewTickets = url => {
	const ticketTab = window.open(url, '_blank');
	ticketTab.focus();
};

const sendPageViewEvent = ({ product }) => {
	const { id: productId, name: productName } = product;
	Analytics.sendPageView({
		pageType: Analytics.PageTypes.CONFIRMATION_SCREEN,
		properties: {
			productId,
			productName,
		},
	});
};

const shouldDisableTranslate = ({ product, params }) => {
	const { language } = product;
	const { lang = 'en' } = params;
	return language === lang.toUpperCase();
};

const onViewMoreTrendingClick = cityCode => {
	const href = `/tours/${getWebPathString(cityCode)}?sort-type=${
		SORT_TYPE.TRENDING
	}`;
	browserHistory.push(href);
};

const handleBookingStage = (booking, pricing, params, location, setStage) => {
	const { id } = booking;
	const { lang, piid } = params;
	const {
		id: microauthTransactionId,
		status: microauthStatus,
	} = BookingUtils.getMicroauthDetails(booking);

	if (
		microauthTransactionId &&
		microauthStatus !== MICROAUTH_STATUS.VERIFIED
	) {
		setStage({ id, stage: BOOKING_FLOW_STAGE.MICROAUTH });
		browserHistory.replace(
			getBookingFlowUrl({
				productId: id,
				lang,
				stage: BOOKING_FLOW_STAGE.MICROAUTH,
				key: piid,
			}),
		);
	} else {
		const stage = BOOKING_FLOW_STAGE.CONFIRMATION;
		setStage({ id, stage });
		if (stage !== getCurrentBookingStage(location)) {
			browserHistory.replace(
				getBookingFlowUrl({
					productId: id,
					lang,
					stage,
					key: piid,
				}),
			);
		}
	}
};

const mapStateToProps = (state, ownProps) => {
	const id = StateUtils.getItineraryProductId(state, ownProps.params.piid);
	const currentCityCode = state.get('city').get('currentCityCode');
	return {
		currentCityCode,
		currentCity: state.getIn(['city', 'citiesMap', currentCityCode]),
		citiesMap: StateUtils.getCitiesMap(state),
		product: StateUtils.getProduct(state, id),
		pricing: StateUtils.getPricing(state, id),
		booking: StateUtils.getBooking(state, id),
		user: StateUtils.getUser(state),
		trendingProductIds:
			state.getIn([
				'productList',
				currentCityCode,
				`sort-type=${SORT_TYPE.TRENDING}`,
				'productIdList',
			]) || new List(),
		tickets: StateUtils.getTicket(state, id),
		isFetchingOrderStatusConfirmation: StateUtils.getIsFetchingOrderStatusConfirmation(
			state,
		),
		orderStatusConfirmation: StateUtils.getOrderStatusConfirmation(state),
		host: StateUtils.getHost(state),
	};
};

const trackLiveChatSales = (booking, isMobile) => {
	const {
		bookingResponse: { id: orderId },
	} = booking;
	const pricePayableUsd = getPricePayableUsd(booking);
	liveChatSalesTracker(orderId, pricePayableUsd, isMobile);
};

const mapDispatchToProps = {
	setBookingStage,
	fetchProductList,
	fetchOrderStatusConfirmation,
	fetchTickets,
	fetchItineraryDetails,
};

export {
	getEventDetails,
	getProductImage,
	getStatusText,
	handleViewTickets,
	sendPageViewEvent,
	shouldDisableTranslate,
	onViewMoreTrendingClick,
	handleBookingStage,
	trackLiveChatSales,
	mapStateToProps,
	mapDispatchToProps,
};
