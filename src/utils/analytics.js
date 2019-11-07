import EnvUtils from './envUtils';
import CookieUtils from './cookieUtils';
import {
	BOOKING_FLOW_TYPE,
	CUSTOM_DIMENSIONS_KEYS,
	HSID_COOKIE_NAME,
	PAGE_TYPES,
	SESSION_COOKIE_NAME,
	VARIANT_FLOW_TYPE,
} from 'Constants/constants';
import defer from './deferUtils';
import FullStory from 'Components/common/fullstory';
import Vero from 'Components/common/vero';
import BookingUtils from './bookingUtils';
import {
	hasSeatingChart,
	isSeatmap,
	isSingleVariantProduct,
} from './bookingFlowUtils';
import SeatmapUtils from './seatmapUtils';
import {
	getCashbackAmount,
	getDiscount,
	getPricePayable,
	getPriceSaved,
	getWalletCreditsUsedForBooking,
} from './breakupUtils';
import PromoUtils from './promoUtils';
import AnalyticsUtils from './analyticsUtils';
import WebEngage from 'Components/common/webEngage';
import ProductUtils from './productUtils';

class Analytics {
	// Page Views to VERO
	static sendPageView({ pageType, properties }) {
		if (EnvUtils.isServer()) return;
		const allProps = Object.assign({}, properties || {}, {
			url: window.location.href,
			path: `${window.location.pathname}${window.location.search}`,
		});
		allProps.sessionId = CookieUtils.getCookie(SESSION_COOKIE_NAME);
		Vero.trackEvent(
			'Viewed',
			Object.assign(allProps, {
				action: 'viewed',
				category: pageType,
			}),
		);
	}

	// This function is the single source of truth to send events to DataLayer
	static trackEvent({ eventName, ...labelProps }) {
		if (EnvUtils.isServer()) return;
		// Sending data to GTM
		const allProps = { event: eventName, ...labelProps };
		// window.dataLayer.push(allProps);
		// VERO Event
		// Vero.trackEvent(eventName, { ...labelProps });
	}

	/**
	 *  These two functions send user attributes to ECommerceAnalytics + other sources
	 *  WARNING: Do not send sessionId. It is auto managed.
	 * */
	static identifyUser({ email, attributes }) {
		if (EnvUtils.isServer()) return;
		// Identify calls should be deferred because they do not rely on context variable (url, path etc.)
		defer(() => {
			const traits = {
				email,
				hsid: CookieUtils.getCookie(HSID_COOKIE_NAME),
			};
			if (attributes) {
				Object.assign(traits, {
					email: attributes.email,
					name: attributes.name,
					phoneNumber: attributes.phoneNumber,
					userId: attributes.userId,
					imageUrl: attributes.imageUrl,
					walletCurrencyCode: attributes.walletCurrency.currency,
					walletCredits: attributes.walletCredits,
				});
			}
			Analytics.trackEvent({
				eventName: 'identifyUser',
				email,
				traits,
			});
			FullStory.identifyUser(traits);
			Vero.identifyUser(traits);
			WebEngage.identifyUser(traits);
		});
	}

	static identifyGuestUser({ userFields }) {
		if (EnvUtils.isServer()) return;
		const basicUserAttributes = {
			name: BookingUtils.getNameFromUserFields({ userFields }),
			email: BookingUtils.getUserEmailFromUserFields({ userFields }),
			phone: BookingUtils.getPhoneNumberFromUserFields({ userFields }),
		};
		// Identify calls should be deferred because they do not rely on context variable (url, path etc.)
		defer(() => {
			Analytics.trackEvent({
				eventName: 'identifyGuestUser',
				...basicUserAttributes,
			});
			// Setting attributes obtained from user fields
			WebEngage.setUserAttributes(basicUserAttributes);
		});
	}

	static sendUserAttributes(attributes) {
		if (EnvUtils.isServer()) return;
		defer(() => {
			window.dataLayer.push({
				event: 'identifyUser',
				traits: attributes,
			});
			FullStory.identifyUser(attributes);
			// UseProof.identifyUser(attributes);
		});
	}

	static sendUserVariablesToDataLayer({ name, userId }) {
		Analytics.sendVariableToDataLayer({
			name: 'customerName',
			value: name,
		});
		Analytics.sendVariableToDataLayer({ name: 'userId', value: userId });
	}

	static trackSearch({ search_string, product_ids }) {
		if (EnvUtils.isServer()) return;
		if (window.fbq) {
			window.fbq('track', 'Search', {
				search_string,
				content_ids: product_ids,
				content_type: 'product',
			});
		}
	}

	static trackCategoryView({ category_name, product_ids }) {
		if (EnvUtils.isServer()) return;
		if (product_ids.length > 0) {
			Analytics.deferSendFbEvent('trackCustom', 'ViewContent', {
				content_name: category_name,
				content_category: 'Arts & Entertainment > Event Tickets',
				content_ids: product_ids,
				content_type: 'product',
			});
		}
	}

	static trackProductPageView(productProps) {
		if (EnvUtils.isServer()) return;
		this.sendPageView({
			pageType: PAGE_TYPES.PRODUCT,
			properties: productProps,
		});
		const { id, name, currency, category } = productProps;
		Analytics.deferSendFbEvent('track', 'ViewContent', {
			content_name: name,
			content_category: category,
			content_ids: [id.toString()],
			content_type: 'product',
			currency,
		});
	}

	static trackAddToCardForFBPixel(productProps) {
		if (EnvUtils.isServer()) return;
		const { id, name, currency, price, category } = productProps;
		Analytics.deferSendFbEvent('track', 'AddToCart', {
			content_name: name,
			content_category: category,
			content_ids: [id.toString()],
			content_type: 'product',
			value: price,
			currency,
		});
	}

	static deferSendFbEvent(category, action, payload) {
		setTimeout(() => {
			if (window.fbq) {
				window.fbq(category, action, payload);
			}
		}, 5000);
	}

	static sendOrderPurchaseAnalyticsEvent = ({
		booking,
		pricing,
		product,
	}) => {
		const { id, breakup, userFields, bookingResponse } = booking;

		// Sending the Purchase event to GTM
		Analytics.trackOrderSuccessAnalyticsEvent({
			booking,
			pricing,
			product,
		});
		// Sending the Purchase event to Vero
		Analytics.trackPurchaseEvent({
			itineraryId: bookingResponse.id,
			revenue: bookingResponse.pricePayable,
			currency: bookingResponse.pricePayableCurrencyCode,
			coupon: bookingResponse.coupon ? bookingResponse.coupon.code : null,
			email: BookingUtils.getUserEmailFromUserFields({ userFields }),
			productId: id,
			productName: product.get('name'),
			categoryId: product.getIn(['collection', 'id']),
			cityName: ProductUtils.getCityDisplayName(product),
			price: product.getIn(['listingPrice', 'finalPrice']),
			tourId: booking.get('selectedTourId'),
			hasCashback: !!getCashbackAmount(breakup),
			cashBackValue: getCashbackAmount(breakup),
			walletCreditsUsed: !!getWalletCreditsUsedForBooking(breakup),
			discount: getDiscount(breakup),
		});
	};

	static trackPurchaseEvent(purchaseObject) {
		if (EnvUtils.isServer()) return;
		const {
			itineraryId,
			revenue, // finalPrice post coupon and wallet
			currency,
			coupon,
			email,
			productId,
			productName,
			categoryId,
			price, // initial price before applying coupon and wallet
			tourId,
			cityName,
			hasCashback,
			cashBackValue,
			walletCreditsUsed,
			discount,
		} = purchaseObject;
		const props = {
			order_id: String(itineraryId),
			checkout_id: String(itineraryId),
			revenue,
			finalPrice: revenue,
			currency,
			coupon,
			tourId,
			email,
			cityName,
			categoryId,
			hasCashback,
			cashBackValue,
			walletCreditsUsed,
			discount,
			tourGroupId: String(productId),
			tourGroupName: productName,
			products: [
				{
					product_id: String(productId),
					name: productName,
					variant: String(tourId),
					price,
				},
			],
		};
		Vero.trackEvent(
			'Order Completed',
			Object.assign(props, {
				category: 'Order Completed',
			}),
		);
	}

	static getExitIntentConfiguration(_props) {
		return {
			callback: () => {},
			timer: 5000,
			aggressive: true,
		};
	}

	static sendVariableToDataLayer({ name, value }) {
		if (EnvUtils.isServer()) return;
		if (process.browser  && window && typeof window !== 'undefined' && window.dataLayer) {
			window.dataLayer.push({
				[name]: value,
			});
		}
	}

	// Order Completion Event
	static trackOrderSuccessAnalyticsEvent({ booking, pricing, product }) {
		const { bookingResponse: response } = booking;
		const {
			id,
			selectedDate,
			selectedTime,
			selectedTourId,
			selectionMap,
			seatMapInfo,
			breakup,
		} = booking;
		const {
			name: productName,
			city: { displayName: city },
		} = product;
		const pricePayable = Number(response.pricePayable);
		const pricePayableUsd = Number(response.pricePayableUsd);
		const extraCharges =
			ProductUtils.getExtraCharges(breakup) ||
			Number(response.totalExtraCharges);
		const discount =
			getDiscount(breakup) || Number(response.priceCouponDiscount);
		const orderValue =
			pricePayable +
			(getPriceSaved(breakup) ||
				discount + Number(response.inventoryDiscount));
		const cashBackValue =
			getCashbackAmount(breakup) || Number(response.totalCashback);
		const paxDetails = ProductUtils.getPaxDetails({ booking, pricing });
		const isSeatMap = isSeatmap(pricing);
		const orderId = response.id;
		const { inventoryStructure } = pricing;
		const isMultiVariant = !isSingleVariantProduct(inventoryStructure);
		const variantFlowType = isMultiVariant
			? VARIANT_FLOW_TYPE.MULTI_VARIANT_FLOW
			: VARIANT_FLOW_TYPE.SINGLE_VARIANT_FLOW;

		if (isSeatMap) {
			const structuredSeatsSelected = SeatmapUtils.getStructuredSelectedSeats(
				seatMapInfo,
			);
			const groupedSeatsSelected = SeatmapUtils.getGroupedSelectedSeats(
				structuredSeatsSelected,
			);
			// Analytics Desktop Events # Order Completed: SeatMap Flow
			Analytics.trackEvent({
				eventName: 'Order Completed',
				tourGroupID: id,
				date: selectedDate,
				time: selectedTime,
				variantId: selectedTourId,
				paxSelected: groupedSeatsSelected,
				paxCount: seatMapInfo.size,
				couponCode: response.coupon ? response.coupon.code : null,
				hasCashback: !!cashBackValue,
				cashBackValue,
				walletCreditsUsed: !!getWalletCreditsUsedForBooking(breakup),
				valueReceivedLocal: pricePayable,
				valueReceivedUSD: pricePayableUsd,
				extraCharges,
				discount,
				orderValue,
				flowType: BOOKING_FLOW_TYPE.SEATMAP,
				productName,
				city,
				orderId,
			});
		} else {
			// Analytics Desktop Events # Order Completed: SVG and Variant Flow
			Analytics.trackEvent({
				eventName: 'Order Completed',
				tourGroupID: id,
				date: selectedDate,
				time: selectedTime,
				variantId: selectedTourId,
				paxDetails,
				paxCount: BookingUtils.getPaxCount(selectionMap),
				couponCode: response.coupon ? response.coupon.code : null,
				hasCashback: !!cashBackValue,
				cashBackValue,
				walletCreditsUsed: !!getWalletCreditsUsedForBooking(breakup),
				valueReceivedLocal: pricePayable,
				valueReceivedUSD: pricePayableUsd,
				extraCharges,
				discount,
				orderValue,
				flowType: hasSeatingChart(pricing)
					? BOOKING_FLOW_TYPE.SVG
					: variantFlowType,
				productName,
				city,
				orderId,
			});
		}
	}

	static trackOrderFailureAnalyticsEvent(bookingRequest, error) {
		const { booking, pricing, product } = bookingRequest;
		const {
			id,
			selectedDate,
			selectedTime,
			selectedTourId,
			selectionMap,
			seatMapInfo,
			breakup,
		} = booking;
		const {
			name: productName,
			city: { displayName: city },
		} = product;
		const pricePayable = Number(getPricePayable(breakup));
		const extraCharges = ProductUtils.getExtraCharges(breakup) || 0;
		const discount = getDiscount(breakup);
		const orderValue = pricePayable + getPriceSaved(breakup);
		const paxDetails = ProductUtils.getPaxDetails({ booking, pricing });
		const isSeatMap = isSeatmap(pricing);
		const appliedPromoCode = PromoUtils.getAppliedPromoCode(booking);
		const { inventoryStructure } = pricing;
		const isMultiVariant = !isSingleVariantProduct(inventoryStructure);
		const variantFlowType = isMultiVariant
			? VARIANT_FLOW_TYPE.MULTI_VARIANT_FLOW
			: VARIANT_FLOW_TYPE.SINGLE_VARIANT_FLOW;
		const errorCode = error.code;
		const errorMessage = error.message;

		if (isSeatMap) {
			const structuredSeatsSelected = SeatmapUtils.getStructuredSelectedSeats(
				seatMapInfo,
			);
			const groupedSeatsSelected = SeatmapUtils.getGroupedSelectedSeats(
				structuredSeatsSelected,
			);
			// Analytics Desktop Events # Order Failed: SeatMap Flow
			Analytics.trackEvent({
				eventName: 'Order Failed',
				tourGroupID: id,
				date: selectedDate,
				time: selectedTime,
				variantId: selectedTourId,
				paxSelected: groupedSeatsSelected,
				paxCount: seatMapInfo.size,
				couponCode: appliedPromoCode,
				hasCashback: !!getCashbackAmount(breakup),
				cashBackValue: getCashbackAmount(breakup),
				walletCreditsUsed: !!getWalletCreditsUsedForBooking(breakup),
				valueReceivedLocal: pricePayable,
				extraCharges,
				discount,
				orderValue,
				flowType: BOOKING_FLOW_TYPE.SEATMAP,
				productName,
				city,
				errorCode,
				errorMessage,
			});
		} else {
			// Analytics Desktop Events # Order Failed: SVG and Variant Flow
			Analytics.trackEvent({
				eventName: 'Order Failed',
				tourGroupID: id,
				date: selectedDate,
				time: selectedTime,
				variantId: selectedTourId,
				paxDetails,
				paxCount: BookingUtils.getPaxCount(selectionMap),
				couponCode: appliedPromoCode,
				hasCashback: !!getCashbackAmount(breakup),
				cashBackValue: getCashbackAmount(breakup),
				walletCreditsUsed: !!getWalletCreditsUsedForBooking(breakup),
				valueReceivedLocal: pricePayable,
				extraCharges,
				discount,
				orderValue,
				flowType: hasSeatingChart(pricing)
					? BOOKING_FLOW_TYPE.SVG
					: variantFlowType,
				productName,
				city,
				errorCode,
				errorMessage,
			});
		}
	}

	static trackConversion({
		product,
		pricePayableUsd,
		bookingId,
		booking,
		pricing,
		pricePayable,
	}) {
		const { id: productId } = product;
		const { breakup } = booking;
		const extraCharges = breakup
			? ProductUtils.getExtraCharges(breakup)
			: 0;
		const paxDetails = ProductUtils.getPaxDetails({ booking, pricing });
		const productProps = ProductUtils.getProductPropertiesForConversionEvent(
			product,
		);
		Object.assign(
			productProps,
			{
				paxDetails,
			},
			{
				price: pricePayable,
				extraCharges,
			},
		);

		// fire AdWords conversion event
		Analytics.trackEvent({
			eventName: 'fireAdwordsConversion',
			adwords_conversion_value: pricePayableUsd,
			adwords_currency_code: 'USD',
			adwords_order_id: bookingId,
		});

		// send BingAds conversion event
		window.uetq = window.uetq || [];
		window.uetq.push({
			ec: 'conversion',
			ea: 'bingConverted',
			ev: pricePayableUsd,
			el: 'bingConversion',
			gv: pricePayableUsd,
			gc: 'USD',
		});

		// send FB purchase event
		if (window.fbq) {
			window.fbq('track', 'Purchase', {
				content_ids: [productId.toString()],
				content_type: 'product',
				value: pricePayableUsd,
				currency: 'USD',
			});
		}

		// Clearing the lastVisitedCategory from localStorage
		AnalyticsUtils.clearLastVisitedCategoryId();
		AnalyticsUtils.clearLastVisitedCategoryValue();
	}

	static setBookingFlowVariablesInDataLayer(product, currencyCode) {
		const { name: productName } = product;
		const primaryCategoryName = ProductUtils.getPrimaryCategoryName(
			product,
		);
		const primaryCategoryId = ProductUtils.getPrimaryCategoryId(product);
		Analytics.sendVariableToDataLayer({
			name: CUSTOM_DIMENSIONS_KEYS.CURRENCY,
			value: currencyCode,
		});
		Analytics.sendVariableToDataLayer({
			name: CUSTOM_DIMENSIONS_KEYS.PRODUCT_NAME,
			value: productName,
		});
		Analytics.sendVariableToDataLayer({
			name: CUSTOM_DIMENSIONS_KEYS.PRIMARY_CATEGORY_NAME,
			value: primaryCategoryName,
		});
		Analytics.sendVariableToDataLayer({
			name: CUSTOM_DIMENSIONS_KEYS.PRIMARY_CATEGORY_ID,
			value: primaryCategoryId,
		});
	}
}

Analytics.PageTypes = {
	ABOUT_US_SCREEN: 'aboutUsScreen',
	CITY_FEED_SCREEN: 'cityFeedScreen',
	CITIES_SCREEN: 'citiesScreen',
	NON_CITY_FEED_SCREEN: 'nonCityFeedScreen',
	TOUR_LIST_SCREEN: 'tourListScreen',
	SUPER_CATEGORY_SCREEN: 'superCategoryScreen',
	COLLECTION_LIST_SCREEN: 'collectionListScreen',
	PRODUCT_SCREEN: 'productScreen',
	DATE_LIST_SCREEN: 'dateListScreen',
	SELECT_SCREEN: 'selectScreen',
	VARIANT_SCREEN: 'variantScreen',
	CHECKOUT_SCREEN: 'checkoutScreen',
	PAYMENT_SCREEN: 'paymentScreen',
	CONFIRMATION_SCREEN: 'confirmationScreen',
	NOT_FOUND_SCREEN: 'notFoundScreen',
	ERROR_SCREEN: 'errorScreen',
	SEARCH_SCREEN: 'searchScreen',
	GIFT_CARD: 'giftCardScreen',
	APP_SCREEN: 'appScreen',
	APP_SHOWCASE_SCREEN: 'appShowcaseScreen',
	ORDER_STATUS_PAGE: 'orderStatusPage',
	WISHLIST_PAGE: 'wishlistPage',
	USER_WISHLISTS_PAGE: 'userWishlistsPage',
	EMBED_CREATE_PAGE: 'embedCreatePage',
	REFERRAL_PAGE: 'referralPage',
	SCHOLARSHIP_PAGE: 'scholarshipPage',
};

// Whenever you add an event here, add a corresponding interaction or non-interaction
// event in segment.jsx
Analytics.Events = {
	CLICKED: 'clicked',
	SCROLLED: 'scrolled',
	ZOOMED: 'zoomed',
	SUCCEEDED: 'succeeded',
	EXPERIMENT: 'experiment',
	BACKEND_EXPERIMENT: 'backendExperiment',
	FAILED: 'failed',
	VIEWED: 'viewed',
	ORDER_COMPLETED: 'Order Completed',
	STARTED: 'Started',
	ENDED: 'ended',
	LOADED: 'loaded',
	INTENT_EXIT_SHOWN: 'intentExitShown',
	SWIPED: 'swiped',
	OPENED: 'opened',
	CLOSED: 'closed',
	CREATED: 'created',
	EXITED: 'exited',
	ADDED: 'added',
	REMOVED: 'removed',
	GEOLOCATION: 'geolocation',
	ERROR: 'error',
	TRANSACTION: 'transaction',
};

export default Analytics;
