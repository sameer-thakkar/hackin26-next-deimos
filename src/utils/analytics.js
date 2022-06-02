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
import { getBreakupObject, getDiscount, getPricePayable } from './breakupUtils';
import { getAppliedPromoCode } from './promoUtils';
import {
	getExtraCharges,
	getPaxDetails,
	getPrimaryCategoryId,
	getPrimaryCategoryName,
	getPrimaryCollectionId,
	getPrimaryCollectionName,
	getPrimarySubCategoryId,
	getPrimarySubCategoryName,
	getProductPropertiesForConversionEvent,
} from './productUtils';
import { getFirstLastName } from './stringUtils';
import { read, remove, write } from './localStorageUtils';
import SmartLook from 'Components/common/smartLook';
import { getAnalyticsFlowType } from './bookingFlowUtils';
import { ANALYTICS_PROPERTIES } from 'Constants/analytics';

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

export const trackPageLoaded = ({ pageType, ...otherProps }) => {
	trackEvent({
		eventName: `${pageType} Loaded`,
		...otherProps,
	});
};

export const trackButtonClick = ({ buttonText, intent }) => {
	trackEvent({
		eventName: 'ButtonClicked',
		'Button Text': buttonText,
		Intent: intent,
	});
};

export const trackCheckoutFieldAdded = ({ fieldName, fieldValue }) => {
	if (!fieldValue?.trim()?.length) return;
	trackEvent({
		eventName: 'Checkout Customer Field Added',
		[ANALYTICS_PROPERTIES.FIELD_NAME]: fieldName,
		[ANALYTICS_PROPERTIES.FIELD_VALUE]: fieldValue,
	});
};

export const trackCheckoutDropdownClicked = ({
	fieldName,
	dropdownType,
	...properties
}) => {
	trackEvent({
		eventName: `${dropdownType} Dropdown Clicked`,
		...(fieldName && { [ANALYTICS_PROPERTIES.FIELD_NAME]: fieldName }),
		...properties,
	});
};

export const trackPaymentFieldAdded = ({ fieldName, paymentType }) => {
	trackEvent({
		eventName: 'Payment Field Added',
		[ANALYTICS_PROPERTIES.FIELD_NAME]: fieldName,
		[ANALYTICS_PROPERTIES.PAYMENT_TYPE]: paymentType,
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
	const { name, email, phone, phoneCountryName, countryDialCode } =
		attributes;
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

export const trackOrderCompletion = ({ booking, pricing, product }) => {
	const { bookingResponse: response } = booking;
	const { id } = booking;
	const breakup = getBreakupObject(booking);
	const pricePayable = Number(response.pricePayable);
	const discount =
		getDiscount(breakup) || Number(response.priceCouponDiscount);
	const orderValue = pricePayable + discount;
	const itineraryId = response.id;
	const priceProfile = getPriceProfile(pricing, booking);
	const { type: profileType } = priceProfile;
	const primaryCollectionId = getPrimaryCollectionId(product);
	const primaryCollectionName = getPrimaryCollectionName(product);
	const primaryCategoryId = getPrimaryCategoryId(product);
	const primaryCategoryName = getPrimaryCategoryName(product);
	const primarySubCategoryId = getPrimarySubCategoryId(product);
	const primarySubCategoryName = getPrimarySubCategoryName(product);
	let flowType = getAnalyticsFlowType(pricing);

	trackEvent({
		eventName: 'Order Completed',
		'Tour Group ID': id,
		'Flow Type': flowType,
		'Is Group': profileType === PROFILE_TYPE.PER_GROUP,
		'Order Value': orderValue,
		'Itinerary Id': itineraryId,
		'Coupon Code': response.coupon ? response.coupon.code : null,
		'Primary Collection Id': primaryCollectionId,
		'Primary Collection Name': primaryCollectionName,
		'Primary Category Id': primaryCategoryId,
		'Primary Category Name': primaryCategoryName,
		'Primary Subcategory Id': primarySubCategoryId,
		'Primary Subcategory Name': primarySubCategoryName,
	});
};

export const trackOrderFailure = (bookingRequest, error) => {
	const { booking, pricing } = bookingRequest;
	const { id } = booking;
	const breakup = getBreakupObject(booking);
	const pricePayable = Number(getPricePayable(breakup));
	const appliedPromoCode = getAppliedPromoCode(booking) || null;
	const discount = getDiscount(breakup);
	const orderValue = pricePayable + discount;
	const errorCode = error.code;
	const errorMessage = error.message;
	trackEvent({
		eventName: 'Order Failed',
		'Tour Group ID': id,
		'Flow Type': getAnalyticsFlowType(pricing),
		'Order Value': orderValue,
		'Coupon Code': appliedPromoCode,
		'Error Code': errorCode,
		'Error Reason': errorMessage,
	});
};

export const trackDateSelected = ({
	flowType,
	date,
	tourId,
	tourIds,
	tgid,
	leadingDays,
	isDefaultDate,
	...otherProps
}) => {
	trackEvent({
		eventName: 'Experience Date Selected',
		'Experience Date': date,
		Ranking: tourIds ? tourIds?.indexOf(Number(tourId)) + 1 : null,
		'No of Tours': tourIds?.length ?? null,
		'Tour Group ID': Number(tgid) ?? null,
		'Tour ID': tourId ?? null,
		'Flow Type': flowType,
		'Lead Time Days': leadingDays ?? null,
		'Triggered By': isDefaultDate ? 'Automatic' : 'User',
		...otherProps,
	});
};

export const trackMwebDrawer = ({
	isOpen,
	flowType,
	tgid,
	type,
	eventLabelStart,
	...otherProps
}) => {
	trackEvent({
		eventName: `${
			eventLabelStart ? eventLabelStart : 'Select Page Drawer'
		} ${isOpen ? 'Open' : 'Closed'}`,
		'Tour Group ID': tgid,
		'Flow Type': flowType,
		'Drawer Type': type,
		...otherProps,
	});
};

export const trackBookingFlowCTAClick = ({
	label,
	tgid,
	drawerType = null,
	flowType = null,
	ranking = null,
	...otherProps
}) => {
	trackEvent({
		eventName: 'Select Page CTA Clicked',
		label,
		'Drawer Type': drawerType,
		'Tour Group ID': Number(tgid),
		'Flow Type': flowType,
		Ranking: ranking,
		...otherProps,
	});
};

export const getExperiencePageEventCommonProperties = product => {
	const {
		language: lang,
		id: tgid,
		city: { code },
		listingPrice,
	} = product;
	const { finalPrice, currencyCode } = listingPrice ?? {};

	return {
		'Tour Group ID': Number(tgid),
		City: code,
		'Display Price': finalPrice,
		'Display Currency': currencyCode,
		Language: lang,
	};
};

export const clearLastVisitedCollectionId = () =>
	remove(CUSTOM_DIMENSIONS_KEYS.COLLECTION_ID);

export const clearLastVisitedCollectionValue = () =>
	remove(CUSTOM_DIMENSIONS_KEYS.COLLECTION_NAME);

export const trackConversion = ({
	product,
	pricePayableUsd,
	itineraryId,
	booking,
	pricing,
	pricePayable,
}) => {
	const breakup = getBreakupObject(booking);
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
		adwords_order_id: itineraryId,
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
	clearLastVisitedCollectionId();
	clearLastVisitedCollectionValue();
};

export const setBookingFlowVariablesInDataLayer = (
	product,
	pricing,
	currencyCode,
) => {
	if (!product || !pricing || !currencyCode) return;
	const { name: productName } = product;
	const primaryCollectionName = getPrimaryCollectionName(product);
	const primaryCollectionId = getPrimaryCollectionId(product);
	sendVariableToDataLayer({
		name: CUSTOM_DIMENSIONS_KEYS.CURRENCY,
		value: currencyCode,
	});
	sendVariableToDataLayer({
		name: CUSTOM_DIMENSIONS_KEYS.PRODUCT_NAME,
		value: productName,
	});
	sendVariableToDataLayer({
		name: CUSTOM_DIMENSIONS_KEYS.PRIMARY_COLLECTION_NAME,
		value: primaryCollectionName,
	});
	sendVariableToDataLayer({
		name: CUSTOM_DIMENSIONS_KEYS.PRIMARY_COLLECTION_ID,
		value: primaryCollectionId,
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
		countryDisplayName,
		currentLanguage = 'en',
		currencyCode,
		pageId,
		lastVisitedCollectionId,
		lastVisitedCollectionName,
		experiment,
		tgid,
		experienceName,
		collectionId,
		collectionName,
		categoryId,
		categoryName,
		subCategoryId,
		subCategoryName,
		flowType,
	} = values;
	const dimensionsMap = {
		[CUSTOM_DIMENSIONS_KEYS.PLATFORM_NAME]: platform,
		[CUSTOM_DIMENSIONS_KEYS.SIGNED_IN]: isSignedIn,
		[CUSTOM_DIMENSIONS_KEYS.HSID]: hsId,
		[CUSTOM_DIMENSIONS_KEYS.CITY]: currentCity,
		[CUSTOM_DIMENSIONS_KEYS.LANGUAGE]: currentLanguage.toLowerCase(),
		[CUSTOM_DIMENSIONS_KEYS.CURRENCY]: currencyCode || null,
		[CUSTOM_DIMENSIONS_KEYS.COLLECTION_ID]: lastVisitedCollectionId,
		[CUSTOM_DIMENSIONS_KEYS.COLLECTION_NAME]: lastVisitedCollectionName,
		[CUSTOM_DIMENSIONS_KEYS.PAGE_ID]: pageId,
		[CUSTOM_DIMENSIONS_KEYS.DOMAIN]: host,
		[CUSTOM_DIMENSIONS_KEYS.PAGE_URL]: `${host}${path}`,
		[CUSTOM_DIMENSIONS_KEYS.EXPERIMENT]: experiment,
		[CUSTOM_DIMENSIONS_KEYS.FLOW_TYPE]: flowType,
		[CUSTOM_DIMENSIONS_KEYS.TGID]: Number(tgid) ?? null,
		[CUSTOM_DIMENSIONS_KEYS.EXPERIENCE_NAME]: experienceName,
		[CUSTOM_DIMENSIONS_KEYS.COUNTRY]: countryDisplayName,
		[CUSTOM_DIMENSIONS_KEYS.COLLECTION_ID]: collectionId,
		[CUSTOM_DIMENSIONS_KEYS.COLLECTION_NAME]: collectionName,
		[CUSTOM_DIMENSIONS_KEYS.CATEGORY_ID]: categoryId,
		[CUSTOM_DIMENSIONS_KEYS.CATEGORY_NAME]: categoryName,
		[CUSTOM_DIMENSIONS_KEYS.SUB_CATEGORY_ID]: subCategoryId,
		[CUSTOM_DIMENSIONS_KEYS.SUB_CATEGORY_NAME]: subCategoryName,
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
export const storeLastVisitedCollection = collection => {
	const { displayName, id } = collection;
	write(CUSTOM_DIMENSIONS_KEYS.COLLECTION_ID, id);
	sendVariableToDataLayer({
		name: CUSTOM_DIMENSIONS_KEYS.COLLECTION_ID,
		value: id,
	});
	write(CUSTOM_DIMENSIONS_KEYS.COLLECTION_NAME, displayName);
	sendVariableToDataLayer({
		name: CUSTOM_DIMENSIONS_KEYS.COLLECTION_NAME,
		value: displayName,
	});
};

export const getLastVisitedCollectionId = () =>
	read(CUSTOM_DIMENSIONS_KEYS.COLLECTION_ID);

export const getLastVisitedCollectionName = () =>
	read(CUSTOM_DIMENSIONS_KEYS.COLLECTION_NAME);

export const getTopProductIds = productIds => {
	if (productIds) {
		const topProductIds = productIds;
		let top10ProductIds = topProductIds;
		if (topProductIds.length > 10) {
			top10ProductIds = topProductIds.splice(0, 10);
		}
		return top10ProductIds;
	}
	return null;
};
