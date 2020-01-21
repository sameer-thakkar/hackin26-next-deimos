import EnvUtils from './envUtils';
import CookieUtils from './cookieUtils';
import {
	HSID_COOKIE_NAME,
	PAGE_TYPES,
	SESSION_COOKIE_NAME,
} from 'Constants/constants';
import defer from './deferUtils';
import FullStory from 'Components/common/fullstory';
import Vero from 'Components/common/vero';

class deprecatedAnalytics {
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

	static track({ event, labelProps, properties, nonInteractive = true }) {
		if (EnvUtils.isServer()) return;
		const allProps = Object.assign({}, properties || {}, labelProps || {});
		allProps.sessionId = CookieUtils.getCookie(SESSION_COOKIE_NAME);
		if (window.gtag) {
			window.gtag('event', event, {
				event_category: 'event',
				event_label: JSON.stringify(allProps),
				non_interaction: nonInteractive,
			});
		}
		window.dataLayer.push(Object.assign({}, { event }, properties));
		Vero.trackEvent(event, allProps);
	}

	static trackExperiment({
		event_action,
		labelProps,
		properties,
		nonInteractive = true,
	}) {
		if (EnvUtils.isServer()) return;
		const allProps = Object.assign({}, properties || {}, labelProps || {});
		if (window.gtag) {
			window.gtag('event', event_action, {
				event_category: labelProps.event_category,
				event_label: labelProps.event_label,
				non_interaction: nonInteractive,
			});
		}
		window.dataLayer.push(
			Object.assign({}, { event: event_action }, properties),
		);
		Vero.trackEvent(event_action, allProps);
	}

	/* The function sends user attributes to ECommerceAnalytics + other sources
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
			window.dataLayer.push({
				event: 'identifyUser',
				email,
				traits,
			});
			FullStory.identifyUser(traits);
			Vero.identifyUser(traits);
			// UseProof.identifyUser(traits);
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

	static trackProductClick(productProps) {
		if (EnvUtils.isServer()) return;
		if (window.gtag) {
			window.gtag('event', 'select_content', {
				content_type: 'product',
				items: [productProps],
				non_interaction: false,
			});
		}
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
		if (window.gtag) {
			window.gtag('event', 'view_search_results', {
				search_term: search_string,
				ecomm_pagetype: 'searchresults',
				dynx_pagetype: 'searchresults',
				non_interaction: false,
			});
		}
	}

	static trackCitiesFeedPageView() {
		if (EnvUtils.isServer()) return;
		if (window.gtag) {
			window.gtag('event', 'page_view', {
				ecomm_pagetype: 'home',
				dynx_pagetype: 'home',
				non_interaction: true,
			});
		}
	}

	static trackCategoryView({ category_name, product_ids }) {
		if (EnvUtils.isServer()) return;
		if (product_ids.length > 0) {
			deprecatedAnalytics.deferSendFbEvent('trackCustom', 'ViewContent', {
				content_name: category_name,
				content_category: 'Arts & Entertainment > Event Tickets',
				content_ids: product_ids,
				content_type: 'product',
			});
		}
		if (window.gtag) {
			window.gtag('event', 'view_item_list', {
				ecomm_prodid: product_ids,
				dynx_itemid: product_ids,
				ecomm_pagetype: 'category',
				dynx_pagetype: 'searchresults',
				ecomm_category: category_name,
				items: product_ids.map((id, position) => ({
					id: id.toString(),
					category: category_name,
					list: category_name,
					list_name: category_name,
					list_position: position,
				})),
				non_interaction: true,
			});
		}
	}

	static trackProductPageView(productProps) {
		if (EnvUtils.isServer()) return;
		this.sendPageView({
			pageType: PAGE_TYPES.PRODUCT,
			properties: productProps,
		});
		const { id, name, currency, price, category } = productProps;
		deprecatedAnalytics.deferSendFbEvent('track', 'ViewContent', {
			content_name: name,
			content_category: category,
			content_ids: [id.toString()],
			content_type: 'product',
			currency,
		});
		if (window.gtag) {
			window.gtag('event', 'view_item', {
				ecomm_prodid: [id.toString()],
				dynx_itemid: [id.toString()],
				ecomm_totalvalue: price,
				dynx_totalvalue: price,
				ecomm_pagetype: 'product',
				dynx_pagetype: 'offerdetail',
				ecomm_category: category,
				items: [productProps],
				non_interaction: false,
			});
		}
	}

	static trackAddToCardForFBPixel(productProps) {
		if (EnvUtils.isServer()) return;
		const { id, name, currency, price, category } = productProps;
		deprecatedAnalytics.deferSendFbEvent('track', 'AddToCart', {
			content_name: name,
			content_category: category,
			content_ids: [id.toString()],
			content_type: 'product',
			value: price,
			currency,
		});
	}

	static trackAddToCart(productProps) {
		if (EnvUtils.isServer()) return;
		const { id, currency, price } = productProps;
		if (window.gtag) {
			window.gtag('event', 'add_to_cart', {
				ecomm_prodid: [id.toString()],
				dynx_itemid: [id.toString()],
				ecomm_totalvalue: price,
				dynx_totalvalue: price,
				ecomm_pagetype: 'cart',
				dynx_pagetype: 'conversionintent',
				value: price,
				currency,
				items: [productProps],
				non_interaction: false,
			});
			window.gtag('event', 'select_content', {
				content_type: 'product',
				items: [productProps],
				non_interaction: false,
			});
		}
	}

	static deferSendFbEvent(category, action, payload) {
		setTimeout(() => {
			if (window.fbq) {
				window.fbq(category, action, payload);
			}
		}, 5000);
	}

	/**
	 * First selection step in the booking. Might be date selection/variant selection etc
	 * @param productProps
	 */
	static trackFirstCheckoutStep(productProps) {
		if (EnvUtils.isServer()) return;
		const { id, currency, price } = productProps;
		if (window.gtag) {
			window.gtag('event', 'begin_checkout', {
				ecomm_prodid: [id.toString()],
				dynx_itemid: [id.toString()],
				ecomm_totalvalue: price,
				dynx_totalvalue: price,
				ecomm_pagetype: 'cart',
				dynx_pagetype: 'conversionintent',
				value: price,
				currency,
				checkout_step: 1,
				items: [productProps],
				non_interaction: false,
			});
			window.gtag('event', 'set_checkout_option', {
				checkout_step: 1,
				non_interaction: false,
			});
		}
	}

	/**
	 * Second selection step in the booking. Might be date selection/variant selection etc
	 * Might be along with first step sometimes (in the same page)
	 * @param productProps
	 */
	static trackSecondCheckoutStep(productProps) {
		if (EnvUtils.isServer()) return;
		const { id, name, currency, price, category } = productProps;
		if (window.fbq) {
			window.fbq('track', 'Lead', {
				content_name: name,
				content_category: category,
				content_ids: [id.toString()],
				content_type: 'product',
				value: price,
				currency,
			});
		}
		if (window.gtag) {
			window.gtag('event', 'checkout_progress', {
				ecomm_prodid: [id.toString()],
				dynx_itemid: [id.toString()],
				ecomm_totalvalue: price,
				dynx_totalvalue: price,
				ecomm_pagetype: 'cart',
				dynx_pagetype: 'conversionintent',
				value: price,
				currency,
				checkout_step: 2,
				items: [productProps],
				non_interaction: false,
			});
			window.gtag('event', 'set_checkout_option', {
				checkout_step: 2,
				non_interaction: false,
			});
		}
	}

	/**
	 * Third step/ page in the booking flow. Typically the page where, user enters his/her info
	 * @param productProps
	 */
	static trackThirdCheckoutStep(productProps) {
		if (EnvUtils.isServer()) return;
		const { id, currency, price } = productProps;
		if (window.gtag) {
			window.gtag('event', 'checkout_progress', {
				ecomm_prodid: [id.toString()],
				dynx_itemid: [id.toString()],
				ecomm_totalvalue: price,
				dynx_totalvalue: price,
				ecomm_pagetype: 'cart',
				dynx_pagetype: 'conversionintent',
				value: price,
				currency,
				checkout_step: 3,
				items: [productProps],
				non_interaction: false,
			});
			window.gtag('event', 'set_checkout_option', {
				checkout_step: 3,
				non_interaction: false,
			});
		}
	}

	/**
	 * Last step/ page in the booking flow. Typically the page where, user enters card info
	 * @param productProps
	 */
	static trackFourthCheckoutStep(productProps) {
		if (EnvUtils.isServer()) return;
		const { id, name, currency, price, category } = productProps;
		if (window.fbq) {
			window.fbq('track', 'InitiateCheckout', {
				content_name: name,
				content_category: category,
				content_ids: [id.toString()],
				content_type: 'product',
				value: price,
				currency,
			});
		}
		if (window.gtag) {
			window.gtag('event', 'checkout_progress', {
				ecomm_prodid: [id.toString()],
				dynx_itemid: [id.toString()],
				ecomm_totalvalue: price,
				dynx_totalvalue: price,
				ecomm_pagetype: 'cart',
				dynx_pagetype: 'conversionintent',
				value: price,
				currency,
				checkout_step: 4,
				items: [productProps],
				non_interaction: false,
			});
			window.gtag('event', 'set_checkout_option', {
				checkout_step: 4,
				non_interaction: false,
			});
		}
	}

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

	static getExitIntentConfiguration({ product, properties }) {
		const allProps = Object.assign({}, product || {}, properties || {});
		return {
			callback: () => {
				deprecatedAnalytics.track({
					event: deprecatedAnalytics.Events.INTENT_EXIT_SHOWN,
					properties: allProps,
				});
			},
			timer: 5000,
			aggressive: true,
		};
	}

	static sendVariableToDataLayer({ name, value }) {
		if (EnvUtils.isServer()) return;
		if (window && window.dataLayer) {
			window.dataLayer.push({
				[name]: value,
			});
		}
	}
}

deprecatedAnalytics.PageTypes = {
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
deprecatedAnalytics.Events = {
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

export default deprecatedAnalytics;
