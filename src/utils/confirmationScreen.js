import Router from 'next/router';
import {
	getTourCityCode,
	isDiscountedFuturesProduct,
} from 'Utils/productUtils';
import {
	getBooking,
	getCitiesMap,
	getCurrenciesMap,
	getCurrentCityTimeZone,
	getDomainLogoConfig,
	getHost,
	getIsFetchingOrderStatusConfirmation,
	getItineraryProductId,
	getOrderStatusConfirmationStatus,
	getPricing,
	getProduct,
	getProductTags,
	getTicketMap,
	getUser,
} from './stateUtils';
import liveChatSalesTracker from './liveChatSalesTracker';
import { setBookingStage, setInstantCheckoutType } from 'Actions/booking';
import { fetchProductList } from 'Thunks/productList';
import { fetchTickets } from 'Thunks/ticket';
import { fetchItineraryDetails } from 'Thunks/itinerary';
import { bookingFlowReplace, getCurrentBookingStage } from './bookingFlowUtils';
import {
	getAddressLine,
	getMicroauthDetails,
	getPeopleDescription,
	getTicketDescription,
} from './bookingUtils';
import {
	BOOKING_FLOW_STAGE,
	INVENTORY_TYPE,
	MICROAUTH_STATUS,
	PRODUCT_BOOKING_STAGE,
	PRODUCT_TAG_TYPE,
	SORT_TYPE,
	VALIDITY_TYPES,
} from 'Constants/constants';
import { getTour } from './pricingUtils';
import { getPricePayableUsd } from './breakupUtils';
import { getLocationObjectFromRouter, getWebPathString } from './urlUtils';
import { fetchOrderStatusConfirmation } from 'Thunks/order';
import { ifIntersectionBetweenArraysExists } from './gen';
import { trackEvent } from 'Utils/analytics';

const EXCLUDED_PRODUCT_TAGS = {
	[PRODUCT_BOOKING_STAGE.CONFIRMATION]: [
		PRODUCT_TAG_TYPE.SELF_CREDIT,
		PRODUCT_TAG_TYPE.GIFT_CREDIT,
		PRODUCT_TAG_TYPE.DISCOUNTED_FUTURES,
	],
};

export const getEventDetails = ({ product, pricing, booking, citiesMap }) => {
	const { name: productName, startLocation } = product;
	const ticketDesc = getTicketDescription(booking, pricing);
	const peopleDesc = getPeopleDescription(booking);
	const timeZone = citiesMap?.[getTourCityCode(product)]?.timeZone;
	const duration = booking?.bookingResponse?.duration;
	const startDate = booking?.bookingResponse?.inventoryLocalDate;
	const startTime = booking?.bookingResponse?.inventoryLocalTime;
	const tourId = booking?.selectedTourId;
	// For no tour id events considering them in FIXED_START_FLEXIBLE_DURATION
	let inventoryType = INVENTORY_TYPE.FIXED_START_FLEXIBLE_DURATION;
	// Handle case of embedded seat maps - if no tour selected then simple return the time.
	if (tourId) {
		const tour = getTour(pricing, tourId);
		inventoryType = tour?.inventoryType;
	}
	return {
		title: productName,
		description: `${ticketDesc || productName}, ${peopleDesc}`,
		location: getAddressLine(startLocation),
		startDate,
		startTime,
		timeZone,
		duration,
		inventoryType,
	};
};

export const getStatusText = (
	orderStatusConfirmation,
	bookingStatus = null,
) => {
	if (orderStatusConfirmation) {
		return orderStatusConfirmation?.orderStatus;
	}
	return bookingStatus;
};

export const handleViewTickets = (url, itineraryId) => {
	trackEvent({
		eventName: 'View Tickets Button Clicked',
		'Itinerary ID': itineraryId,
		'Ticket URL': url,
	});
	const ticketTab = window.open(url, '_blank');
	ticketTab.focus();
};

export const shouldDisableTranslate = ({ product, params }) => {
	const { language } = product;
	const { lang = 'en' } = params;
	return language === lang.toUpperCase();
};

export const onViewMoreTrendingClick = cityCode => {
	const url = `/tours/${getWebPathString(cityCode)}?sort-type=${
		SORT_TYPE.TRENDING
	}`;
	const href = `/tours/[city]?sort-type=${SORT_TYPE.TRENDING}`;
	Router.push(href, url);
};

export const handleBookingStage = (
	booking,
	pricing,
	params,
	location,
	setStage,
) => {
	const { id } = booking;
	const { lang, piid } = params;
	const { id: microauthTransactionId, status: microauthStatus } =
		getMicroauthDetails(booking);

	if (
		microauthTransactionId &&
		microauthStatus !== MICROAUTH_STATUS.VERIFIED
	) {
		const stage = BOOKING_FLOW_STAGE.MICROAUTH;
		setStage({ id, stage });
		bookingFlowReplace({
			id,
			lang,
			stage,
			key: piid,
		});
	} else {
		const stage = BOOKING_FLOW_STAGE.CONFIRMATION;
		setStage({ id, stage });
		if (stage !== getCurrentBookingStage(location)) {
			bookingFlowReplace({
				id,
				lang,
				stage,
				key: piid,
			});
		}
	}
};

export const trackLiveChatSales = (booking, isMobile) => {
	const {
		bookingResponse: { id: itineraryId },
	} = booking;
	const pricePayableUsd = getPricePayableUsd(booking);
	liveChatSalesTracker(itineraryId, pricePayableUsd, isMobile);
};

export const ifProductHaveValidTags = (productTags, excludedProductTags) =>
	!ifIntersectionBetweenArraysExists(productTags, excludedProductTags);

export const getExcludedProductTagsForType = type =>
	EXCLUDED_PRODUCT_TAGS[type];

export const showNonExperiencesConfirmationPage = productTags =>
	!ifProductHaveValidTags(
		productTags,
		getExcludedProductTagsForType(PRODUCT_BOOKING_STAGE.CONFIRMATION),
	);

export const mapStateToProps = (state, ownProps) => {
	const { query, pathname, asPath } = ownProps.router;
	const id = getItineraryProductId(state, query.piid);
	const location = getLocationObjectFromRouter(query, pathname, asPath);
	const booking = getBooking(state, id);
	const currentCityCode = state?.city?.currentCityCode;
	const productTags = getProductTags(state, id, booking);
	const originalTimezone = getCurrentCityTimeZone(state);
	const isDiscountedFutureProduct = isDiscountedFuturesProduct(productTags);

	return {
		id,
		params: query,
		location,
		currentCityCode,
		productTags,
		isDiscountedFutureProduct,
		booking,
		currentCity: state?.city?.citiesMap?.[currentCityCode],
		citiesMap: getCitiesMap(state),
		currenciesMap: getCurrenciesMap(state),
		product: getProduct(state, id),
		pricing: getPricing(state, id),
		user: getUser(state),
		trendingProductIds:
			state?.productList?.[currentCityCode]?.[
				`sort-type=${SORT_TYPE.TRENDING}`
			]?.productIdList || [],
		ticketMap: getTicketMap(state),
		isFetchingOrderStatusConfirmation:
			getIsFetchingOrderStatusConfirmation(state),
		orderStatusConfirmation: getOrderStatusConfirmationStatus(state),
		host: getHost(state),
		logoConfig: getDomainLogoConfig(state),
		originalTimezone,
	};
};

export const getStrictestPolicy = ({
	policyMap,
	isCancellationPolicy = false,
}) => {
	const isFlexibleKey = isCancellationPolicy
		? 'cancellable'
		: 'reschedulable';
	const flexibleUpToKey = isCancellationPolicy
		? 'cancellableUpTo'
		: 'reschedulableUpTo';

	let policyArray = Object.entries(policyMap);
	const firstNonFlexiblePolicy = policyArray.find(
		arr => !arr[1][isFlexibleKey],
	);

	// if cancellable/reschedule is false, that's the strictest policy
	if (firstNonFlexiblePolicy) return firstNonFlexiblePolicy;

	policyArray = policyArray
		.filter(arr => arr[1][isFlexibleKey])
		.sort((a, b) => a[1][flexibleUpToKey] - b[1][flexibleUpToKey]);

	return policyArray?.[0];
};

const getTicketValidityByType = ({
	vaildityType = VALIDITY_TYPES.NOT_EXTENDABLE,
	untilDate = null,
	untilDays = null,
}) => ({
	ticketValidityType: vaildityType,
	ticketValidityUntilDate: untilDate,
	ticketValidityUntilDaysFromPurchase: untilDays,
});

const strictestExtendUntilDate = ticketValidities => {
	let validities = [...ticketValidities];
	validities = validities
		.filter(
			validity =>
				validity.ticketValidityType === VALIDITY_TYPES.UNTIL_DATE,
		)
		.sort(
			(a, b) =>
				new Date(a.ticketValidityUntilDate).getTime() -
				new Date(b.ticketValidityUntilDate).getTime(),
		);
	return validities[0];
};

const strictestExtendUntilDays = ticketValidities => {
	let validities = [...ticketValidities];
	validities = validities
		.filter(
			validity =>
				validity.ticketValidityType ===
				VALIDITY_TYPES.UNTIL_DAYS_FROM_PURCHASE,
		)
		.sort(
			(a, b) =>
				Number(a.ticketValidityUntilDaysFromPurchase) -
				Number(b.ticketValidityUntilDaysFromPurchase),
		);
	return validities[0];
};

export const getStrictestTicketValidity = ({ ticketValidityMap }) => {
	/* choosing any bookingId, as booking date and time
	doesn't matter for the policy in this case */
	let [ticketValidityBookingId] = Object.keys(ticketValidityMap);
	let ticketValidities = Object.values(ticketValidityMap);
	const hasAnyNonExtendableValidity = ticketValidities.some(
		validity =>
			validity.ticketValidityType === VALIDITY_TYPES.NOT_EXTENDABLE,
	);
	const hasEveryUntilDateValidity = ticketValidities.every(
		validity => validity.ticketValidityType === VALIDITY_TYPES.UNTIL_DATE,
	);
	const hasEveryUntilDaysValidity = ticketValidities.every(
		validity =>
			validity.ticketValidityType ===
			VALIDITY_TYPES.UNTIL_DAYS_FROM_PURCHASE,
	);
	let strictestPolicy;

	switch (true) {
		case hasAnyNonExtendableValidity:
			strictestPolicy = getTicketValidityByType({});
			break;
		case hasEveryUntilDateValidity:
			strictestPolicy = strictestExtendUntilDate(ticketValidities);
			break;
		case hasEveryUntilDaysValidity:
			strictestPolicy = strictestExtendUntilDays(ticketValidities);
			break;
		default:
			strictestPolicy = getTicketValidityByType({
				vaildityType: VALIDITY_TYPES.EXTENDABLE_BUT_UNKNOWN,
			});
			break;
	}

	return [ticketValidityBookingId, strictestPolicy];
};

export const getCorrectBookingIdForPolicyContent = ({
	cancellationPolicyBookingId,
	reschedulePolicyBookingId,
	ticketValidityBookingId,
	cancellationPolicy,
	reschedulePolicy,
}) => {
	switch (true) {
		case cancellationPolicy.cancellable:
			return cancellationPolicyBookingId;
		case reschedulePolicy.reschedulable:
			return reschedulePolicyBookingId;
		default:
			return ticketValidityBookingId;
	}
};

export const mapDispatchToProps = {
	setBookingStage,
	fetchProductList,
	fetchOrderStatusConfirmation,
	fetchTickets,
	fetchItineraryDetails,
	setInstantCheckoutType,
};
