/* eslint-disable no-console */
import { isServer } from './envUtils';
import { getCookie } from './cookieUtils';
import {
	ANALYTICS_FLOW_TYPE,
	CUSTOM_DIMENSIONS_KEYS,
	HSID_COOKIE_NAME,
	PROFILE_TYPE,
} from 'Constants/constants';
import defer from './deferUtils';
import {
	getNameFromUserFields,
	getPhoneNumberFromUserFields,
	getPriceProfile,
	getUserEmailFromUserFields,
} from './bookingUtils';
import { getBreakup, getDiscount, getPricePayable } from './breakupUtils';
import { getAppliedPromoCode } from './promoUtils';
import {
	getExtraCharges,
	getPaxDetails,
	getPrimaryCategoryId,
	getPrimaryCategoryName,
	getProductPropertiesForConversionEvent,
} from './productUtils';
import { getFirstLastName } from './stringUtils';
import { read, remove, write } from './localStoreUtils';
import SmartLook from 'Components/common/smartLook';
import { getAnalyticsFlowType } from './bookingFlowUtils';
import { getCancellationInsuranceTours } from 'Utils/variantUtils';

// This function is the single source of truth to send events to DataLayer
export const trackEvent = ({ eventName, ...labelProps }) => {
	if (isServer()) return;
	if (typeof window !== 'undefined' && !window.dataLayer) {
		console.group('trackEvent failed!');
		console.log({ eventName, labelProps });
		console.groupEnd();
		return;
	}
	const allProps = {
		event: eventName,
		'Is NextJS': true,
		...labelProps,
	};
	window.dataLayer.push(allProps);
};

export const sendVariableToDataLayer = ({ name, value }) => {
	if (isServer()) return;
	if (typeof window !== 'undefined' && !window.dataLayer) {
		console.group('sendVariableToDataLayer failed!');
		console.log({ name, value });
		console.groupEnd();
		return;
	}
	const lastVariableEntry =
		window.dataLayer[
			window.dataLayer.map(prop => Object.keys(prop)[0]).lastIndexOf(name)
		];
	if (lastVariableEntry && Object.values(lastVariableEntry)[0] === value)
		return;
	window.dataLayer.push({
		[name]: value,
	});
};

export const trackPageView = ({ pageType, ...otherProps }) => {
	trackEvent({
		eventName: `${pageType} Viewed`,
		...otherProps,
	});
	sendVariableToDataLayer({
		name: 'Page Type',
		value: pageType,
	});
};

/**
 *  These two functions send user attributes to ECommerceAnalytics + other sources
 *  WARNING: Do not send sessionId. It is auto managed.
 * */
export const identifyUser = ({ emailId = '', attributes }) => {
	if (isServer()) return;
	// Identify calls should be deferred because they do not rely on context variable (url, path etc.)
	defer(() => {
		let traits = {
			emailId,
			hsid: getCookie(HSID_COOKIE_NAME),
		};
		if (attributes) {
			let walletCurrencyCode = null;
			const {
				email,
				name,
				phoneNumber,
				userId,
				imageUrl,
				walletCurrency,
				walletCredits,
			} = attributes;
			if (walletCurrency) {
				const { code } = walletCurrency;
				walletCurrencyCode = code;
			}
			traits = {
				...traits,
				...(email && { email }),
				...(name && { name }),
				...(phoneNumber && { phoneNumber }),
				...(userId && { userId }),
				...(imageUrl && { imageUrl }),
				...(walletCurrency &&
					walletCurrencyCode && { walletCurrencyCode }),
				...(walletCurrency && { walletCredits }),
			};
		}
		trackEvent({
			eventName: 'User Identified',
			email: traits.email,
			traits,
		});
		SmartLook.identifyUser(traits);
	});
};

export const setUserAttributes = attributes => {
	const {
		name,
		email,
		phone,
		phoneCountryName,
		countryDialCode,
	} = attributes;
	const { firstName, lastName } = getFirstLastName(name);
	const userAttributes = {
		...(firstName && { we_first_name: firstName }),
		...(lastName && { we_last_name: lastName }),
		...(email && { we_email: email }),
		...(phone && { we_phone: phone }),
		...(phoneCountryName && { phoneCountryName }),
		...(countryDialCode && { countryDialCode: `+${countryDialCode}` }),
	};
	// trackEvent({
	// 	eventName: 'Set User Attributes',
	// 	'User Attributes': userAttributes,
	// });
};

export const identifyGuestUser = ({ userFields }) => {
	if (!userFields) return;
	const basicUserAttributes = {
		name: getNameFromUserFields({ userFields }),
		email: getUserEmailFromUserFields({ userFields }),
		phone: getPhoneNumberFromUserFields({ userFields }),
	};
	// Identify calls should be deferred because they do not rely on context variable (url, path etc.)
	defer(() => {
		trackEvent({
			eventName: 'identifyGuestUser',
			...basicUserAttributes,
		});
		// Setting attributes obtained from user fields
		setUserAttributes(basicUserAttributes);
	});
};

export const trackUserLogout = () => {
	trackEvent({
		eventName: 'User Logout',
	});
};

export const getExitIntentConfiguration = () => ({
	callback: () => {},
	timer: 5000,
	aggressive: true,
});

export const sendUserVariablesToDataLayer = ({ name, userId }) => {
	sendVariableToDataLayer({
		name: 'Customer Name',
		value: name,
	});
	sendVariableToDataLayer({
		name: 'User Id',
		value: String(userId),
	});
};

export const trackOrderCompletion = ({
	booking,
	pricing,
	isSelfCreditProduct,
	isGiftCreditProduct,
}) => {
	const { bookingResponse: response } = booking;
	const { id, selectedTourId } = booking;
	const breakup = getBreakup(booking);
	const { tourMap } = pricing;
	const pricePayable = Number(response.pricePayable);
	const discount =
		getDiscount(breakup) || Number(response.priceCouponDiscount);
	const orderValue = pricePayable + discount;
	const orderId = response.id;
	const priceProfile = getPriceProfile(pricing, booking);
	const { type: profileType } = priceProfile;
	let flowType = getAnalyticsFlowType(pricing);
	if (isSelfCreditProduct || isGiftCreditProduct) {
		flowType = ANALYTICS_FLOW_TYPE.GIFT_CREDITS;
	}
	const cancellationInsuranceToursIds = getCancellationInsuranceTours(
		tourMap,
	);
	trackEvent({
		eventName: 'Order Completed',
		'Tour Group ID': id,
		'Flow Type': flowType,
		'Is Group': profileType === PROFILE_TYPE.PER_GROUP,
		'Order Value': orderValue,
		'Order Id': orderId,
		'Coupon Code': response.coupon ? response.coupon.code : null,
		'Cancellation Opted':
			cancellationInsuranceToursIds.indexOf(`${String(selectedTourId)}`) >
			-1,
	});
};

export const trackOrderFailure = (bookingRequest, error) => {
	const { booking, pricing } = bookingRequest;
	const { id, selectedTourId } = booking;
	const { tourMap } = pricing;
	const breakup = getBreakup(booking);
	const pricePayable = Number(getPricePayable(breakup));
	const appliedPromoCode = getAppliedPromoCode(booking) || null;
	const discount = getDiscount(breakup);
	const orderValue = pricePayable + discount;
	const errorCode = error.code;
	const errorMessage = error.message;
	const cancellationInsuranceToursIds = getCancellationInsuranceTours(
		tourMap,
	);
	trackEvent({
		eventName: 'Order Failed',
		'Tour Group ID': id,
		'Flow Type': getAnalyticsFlowType(pricing),
		'Order Value': orderValue,
		'Coupon Code': appliedPromoCode,
		'Error Code': errorCode,
		'Error Reason': errorMessage,
		'Cancellation Opted':
			cancellationInsuranceToursIds.indexOf(`${String(selectedTourId)}`) >
			-1,
	});
};

export const clearLastVisitedCategoryId = () =>
	remove(CUSTOM_DIMENSIONS_KEYS.CATEGORY_ID);

export const clearLastVisitedCategoryValue = () =>
	remove(CUSTOM_DIMENSIONS_KEYS.CATEGORY_NAME);

export const trackConversion = ({
	product,
	pricePayableUsd,
	bookingId,
	booking,
	pricing,
	pricePayable,
}) => {
	const breakup = getBreakup(booking);
	const extraCharges = breakup ? getExtraCharges(breakup) : 0;
	const paxDetails = getPaxDetails({ booking, pricing });
	const productProps = getProductPropertiesForConversionEvent(product);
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
	trackEvent({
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
	// Clearing the lastVisitedCategory from localStorage
	clearLastVisitedCategoryId();
	clearLastVisitedCategoryValue();
};

export const setBookingFlowVariablesInDataLayer = (
	product,
	pricing,
	currencyCode,
) => {
	if (!product || !pricing || !currencyCode) return;
	const { name: productName } = product;
	const primaryCategoryName = getPrimaryCategoryName(product);
	const primaryCategoryId = getPrimaryCategoryId(product);
	sendVariableToDataLayer({
		name: CUSTOM_DIMENSIONS_KEYS.CURRENCY,
		value: currencyCode,
	});
	sendVariableToDataLayer({
		name: CUSTOM_DIMENSIONS_KEYS.PRODUCT_NAME,
		value: productName,
	});
	sendVariableToDataLayer({
		name: CUSTOM_DIMENSIONS_KEYS.PRIMARY_CATEGORY_NAME,
		value: primaryCategoryName,
	});
	sendVariableToDataLayer({
		name: CUSTOM_DIMENSIONS_KEYS.PRIMARY_CATEGORY_ID,
		value: primaryCategoryId,
	});
	sendVariableToDataLayer({
		name: CUSTOM_DIMENSIONS_KEYS.FLOW_TYPE,
		value: getAnalyticsFlowType(pricing),
	});
};

export const setCustomDimensions = values => {
	const {
		hsId,
		platform,
		isSignedIn,
		host,
		path,
		currentCity,
		currentLanguage = 'en',
		currencyCode,
		pageId,
		lastVisitedCategoryId,
		lastVisitedCategoryName,
		experiment,
	} = values;
	const dimensionsMap = {
		[CUSTOM_DIMENSIONS_KEYS.PLATFORM_NAME]: platform,
		[CUSTOM_DIMENSIONS_KEYS.SIGNED_IN]: isSignedIn,
		[CUSTOM_DIMENSIONS_KEYS.HSID]: hsId,
		[CUSTOM_DIMENSIONS_KEYS.CITY]: currentCity,
		[CUSTOM_DIMENSIONS_KEYS.LANGUAGE]: currentLanguage.toLowerCase(),
		[CUSTOM_DIMENSIONS_KEYS.CURRENCY]: currencyCode || null,
		[CUSTOM_DIMENSIONS_KEYS.CATEGORY_ID]: lastVisitedCategoryId,
		[CUSTOM_DIMENSIONS_KEYS.CATEGORY_NAME]: lastVisitedCategoryName,
		[CUSTOM_DIMENSIONS_KEYS.PAGE_ID]: pageId,
		[CUSTOM_DIMENSIONS_KEYS.DOMAIN]: host,
		[CUSTOM_DIMENSIONS_KEYS.PAGE_URL]: `${host}${path}`,
		[CUSTOM_DIMENSIONS_KEYS.EXPERIMENT]: experiment,
	};
	Object.keys(dimensionsMap)
		.filter(k => dimensionsMap[k])
		.forEach(key => {
			sendVariableToDataLayer({
				name: key,
				value: dimensionsMap[key],
			});
		});
};

// Updating Custom Dimension by saving it to local Storage  : Last Visited Category
export const storeLastVisitedCategory = category => {
	const { displayName, id } = category;
	write(CUSTOM_DIMENSIONS_KEYS.CATEGORY_ID, id);
	sendVariableToDataLayer({
		name: CUSTOM_DIMENSIONS_KEYS.CATEGORY_ID,
		value: id,
	});
	write(CUSTOM_DIMENSIONS_KEYS.CATEGORY_NAME, displayName);
	sendVariableToDataLayer({
		name: CUSTOM_DIMENSIONS_KEYS.CATEGORY_NAME,
		value: displayName,
	});
};

export const getLastVisitedCategoryId = () =>
	read(CUSTOM_DIMENSIONS_KEYS.CATEGORY_ID);

export const getLastVisitedCategoryName = () =>
	read(CUSTOM_DIMENSIONS_KEYS.CATEGORY_NAME);

export const getTopProductIds = productIds => {
	if (productIds) {
		const topProductIds = productIds.toJS();
		let top10ProductIds = topProductIds;
		if (topProductIds.length > 10) {
			top10ProductIds = topProductIds.splice(0, 10);
		}
		return top10ProductIds;
	}
	return null;
};
