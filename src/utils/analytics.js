/* eslint-disable no-console */
import SmartLook from 'Components/common/smartLook';

import { getAnalyticsFlowType } from 'Utils/bookingFlowUtils';
import {
	getNameFromUserFields,
	getPhoneNumberFromUserFields,
	getPriceProfile,
	getUserEmailFromUserFields,
} from 'Utils/bookingUtils';
import {
	getBreakupObject,
	getDiscount,
	getPricePayable,
} from 'Utils/breakupUtils';
import { getCookie } from 'Utils/cookieUtils';
import defer from 'Utils/deferUtils';
import { isServer } from 'Utils/envUtils';
import { jsonEquals } from 'Utils/gen';
import { read, remove, write } from 'Utils/localStorageUtils';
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
} from 'Utils/productUtils';
import { getAppliedPromoCode } from 'Utils/promoUtils';
import { getFirstLastName } from 'Utils/stringUtils';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { HSID_COOKIE_NAME, PROFILE_TYPE } from 'Constants/constants';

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

	if (lastVariableEntry) {
		const prevValue = Object.values(lastVariableEntry)[0];
		const isEqual =
			typeof prevValue === 'string'
				? prevValue === value
				: jsonEquals(prevValue, value);
		if (isEqual) return;
	}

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

export const getOrderCompletionParams = ({ booking, pricing, product }) => {
	const { bookingResponse: response } = booking ?? {};
	const breakup = getBreakupObject(booking);
	const pricePayable = Number(response?.pricePayable);
	const discount =
		getDiscount(breakup) || Number(booking?.response?.priceCouponDiscount);
	const orderValue = pricePayable + discount;
	const itineraryId = response?.id;
	const priceProfile = getPriceProfile(pricing, booking);
	const { priceProfileType: profileType } = priceProfile ?? {};
	const primaryCollectionId = getPrimaryCollectionId(product);
	const primaryCollectionName = getPrimaryCollectionName(product);
	const primaryCategoryId = getPrimaryCategoryId(product);
	const primaryCategoryName = getPrimaryCategoryName(product);
	const primarySubCategoryId = getPrimarySubCategoryId(product);
	const primarySubCategoryName = getPrimarySubCategoryName(product);
	let flowType = getAnalyticsFlowType(pricing, product);

	return {
		id: booking.id,
		flowType,
		profileType: profileType === PROFILE_TYPE.PER_GROUP,
		orderValue,
		itineraryId,
		couponCode: response?.coupon ? response?.coupon?.code : null,
		primaryCollectionId,
		primaryCollectionName,
		primaryCategoryId,
		primaryCategoryName,
		primarySubCategoryId,
		primarySubCategoryName,
	};
};

export const trackOrderCompletion = ({ booking, pricing, product }) => {
	const {
		id,
		flowType,
		profileType,
		orderValue,
		itineraryId,
		couponCode,
		primaryCollectionId,
		primaryCollectionName,
		primaryCategoryId,
		primaryCategoryName,
		primarySubCategoryId,
		primarySubCategoryName,
	} = getOrderCompletionParams({ booking, pricing, product });

	trackEvent({
		eventName: 'Order Completed',
		'Tour Group ID': id,
		'Flow Type': flowType,
		'Is Group': profileType,
		'Order Value': orderValue,
		'Itinerary Id': itineraryId,
		'Coupon Code': couponCode,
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
	hasDiscount = false,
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
		'Discounted Seat Available': hasDiscount,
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
	const { finalPrice, currencyCode, originalPrice } = listingPrice ?? {};

	return {
		[ANALYTICS_PROPERTIES.TGID]: Number(tgid),
		[ANALYTICS_PROPERTIES.CITY]: code,
		[ANALYTICS_PROPERTIES.DISPLAY_PRICE]: finalPrice,
		[ANALYTICS_PROPERTIES.DISPLAY_CURRENCY]: currencyCode,
		[ANALYTICS_PROPERTIES.DISCOUNT]: finalPrice < originalPrice,
		Language: lang,
	};
};

export const clearLastVisitedCollectionId = () =>
	remove(ANALYTICS_PROPERTIES.COLLECTION_ID);

export const clearLastVisitedCollectionValue = () =>
	remove(ANALYTICS_PROPERTIES.COLLECTION_NAME);

export const getFireAdwordConversionParams = ({
	pricePayableUsd,
	itineraryId,
}) => {
	return {
		adwords_conversion_value: pricePayableUsd,
		adwords_currency_code: 'USD',
		adwords_order_id: itineraryId,
	};
};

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
	const adWordConversionParams = getFireAdwordConversionParams({
		pricePayableUsd,
		itineraryId,
	});

	// fire AdWords conversion event
	trackEvent({
		eventName: 'fireAdwordsConversion',
		...adWordConversionParams,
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
		name: ANALYTICS_PROPERTIES.CURRENCY,
		value: currencyCode,
	});
	sendVariableToDataLayer({
		name: ANALYTICS_PROPERTIES.PRODUCT_NAME,
		value: productName,
	});
	sendVariableToDataLayer({
		name: ANALYTICS_PROPERTIES.PRIMARY_COLLECTION_NAME,
		value: primaryCollectionName,
	});
	sendVariableToDataLayer({
		name: ANALYTICS_PROPERTIES.PRIMARY_COLLECTION_ID,
		value: primaryCollectionId,
	});
	sendVariableToDataLayer({
		name: ANALYTICS_PROPERTIES.FLOW_TYPE,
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
		currentLanguage = 'EN',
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
		averageRating,
		reviewCount,
		currentPageType,
	} = values;
	const dimensionsMap = {
		[ANALYTICS_PROPERTIES.PLATFORM_NAME]: platform,
		[ANALYTICS_PROPERTIES.SIGNED_IN]: isSignedIn,
		[ANALYTICS_PROPERTIES.HSID]: hsId,
		[ANALYTICS_PROPERTIES.CITY]: currentCity,
		[ANALYTICS_PROPERTIES.LANGUAGE]: currentLanguage,
		[ANALYTICS_PROPERTIES.PAGE_TYPE]: currentPageType,
		[ANALYTICS_PROPERTIES.CURRENCY]: currencyCode || null,
		[ANALYTICS_PROPERTIES.COLLECTION_ID]: lastVisitedCollectionId,
		[ANALYTICS_PROPERTIES.COLLECTION_NAME]: lastVisitedCollectionName,
		[ANALYTICS_PROPERTIES.PAGE_ID]: pageId,
		[ANALYTICS_PROPERTIES.DOMAIN]: host,
		[ANALYTICS_PROPERTIES.PAGE_URL]: `${host}${path}`,
		[ANALYTICS_PROPERTIES.EXPERIMENT]: experiment,
		[ANALYTICS_PROPERTIES.FLOW_TYPE]: flowType,
		[ANALYTICS_PROPERTIES.TGID]: Number(tgid) ?? null,
		[ANALYTICS_PROPERTIES.EXPERIENCE_NAME]: experienceName,
		[ANALYTICS_PROPERTIES.COUNTRY]: countryDisplayName,
		[ANALYTICS_PROPERTIES.COLLECTION_ID]: collectionId,
		[ANALYTICS_PROPERTIES.COLLECTION_NAME]: collectionName,
		[ANALYTICS_PROPERTIES.CATEGORY_ID]: categoryId,
		[ANALYTICS_PROPERTIES.CATEGORY_NAME]: categoryName,
		[ANALYTICS_PROPERTIES.SUB_CATEGORY_ID]: subCategoryId,
		[ANALYTICS_PROPERTIES.SUB_CATEGORY_NAME]: subCategoryName,
		[ANALYTICS_PROPERTIES.AVERAGE_RATING]: averageRating,
		[ANALYTICS_PROPERTIES.NO_OF_REVIEWS]: reviewCount,
		[ANALYTICS_PROPERTIES.GOOGLE_REMARKETING.DRM_CUSTOM_PARAMS]: {
			[ANALYTICS_PROPERTIES.CITY]: currentCity,
			[ANALYTICS_PROPERTIES.LANGUAGE]: currentLanguage,
			[ANALYTICS_PROPERTIES.CURRENCY]: currencyCode || null,
			[ANALYTICS_PROPERTIES.PAGE_TYPE]: currentPageType,
			[ANALYTICS_PROPERTIES.SIGNED_IN]: isSignedIn,
			[ANALYTICS_PROPERTIES.GOOGLE_REMARKETING.GOOGLE_BUSINESS_VERTICAL]:
				'custom',
		},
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
	write(ANALYTICS_PROPERTIES.COLLECTION_ID, id);
	sendVariableToDataLayer({
		name: ANALYTICS_PROPERTIES.COLLECTION_ID,
		value: id,
	});
	write(ANALYTICS_PROPERTIES.COLLECTION_NAME, displayName);
	sendVariableToDataLayer({
		name: ANALYTICS_PROPERTIES.COLLECTION_NAME,
		value: displayName,
	});
};

export const getLastVisitedCollectionId = () =>
	read(ANALYTICS_PROPERTIES.COLLECTION_ID);

export const getLastVisitedCollectionName = () =>
	read(ANALYTICS_PROPERTIES.COLLECTION_NAME);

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

const getSectionIndex = target => {
	if (!target) return null;
	if (target.dataset?.sectionRank) return +target.dataset.sectionRank;

	const allSections = document.querySelectorAll(
		'.core-section-header-container',
	);
	const currentIndex = Array.from(allSections)
		.map((node, index) => {
			node.dataset.sectionRank = index + 1;
			return node;
		})
		.findIndex(node => target.isSameNode(node));
	return currentIndex + 1;
};

export const trackSectionViews = (eventName, sectionName, index) => {
	return ref => {
		if (!index) index = getSectionIndex(ref.current);

		trackEvent({
			eventName: eventName,
			Ranking: index,
			Section: sectionName,
		});
	};
};
