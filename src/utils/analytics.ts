/* eslint-disable no-console */
import FingerprintJS from '@fingerprintjs/fingerprintjs-pro';

import SmartLook from 'Components/common/smartLook';

import type { TExperimentationInfoByType } from 'Hooks/useSearchResults.types';
import { getAnalyticsFlowType } from 'Utils/bookingFlowUtils';
import {
	getNameFromUserFields,
	getPhoneNumberFromUserFields,
	getUserEmailFromUserFields,
} from 'Utils/bookingUtils';
import { getDiscount, getPricePayable } from 'Utils/breakupUtils';
import { getCookie } from 'Utils/cookieUtils';
import { countNoOfDaysFromDate } from 'Utils/dateUtils';
import defer from 'Utils/deferUtils';
import { isProductionEnvironment, isServer } from 'Utils/envUtils';
import { read, remove, write } from 'Utils/localStorageUtils';
import {
	getPrimaryCollectionId,
	getPrimaryCollectionName,
} from 'Utils/productUtils';
import { getAppliedPromoCode } from 'Utils/promoUtils';
import { capitalizeOnlyFirstLetter, getFirstLastName } from 'Utils/stringUtils';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	TRIGGERED_BY,
} from 'Constants/analytics';
import {
	FINGERPRINT_CONFIG,
	HEADOUT_DOMAIN,
	HSID_COOKIE_NAME,
	SEARCH_ENTITY_TYPE,
} from 'Constants/constants';

import { sendException } from './coralogix/log';
import { getSearchSessionId, startSearchSession } from './searchSession';

export type TDlValue = string | number | boolean | null | undefined;
type TDlProperty = Record<string, TDlValue>;

// This function is the single source of truth to send events to DataLayer

export const trackEvent = ({ eventName, ...labelProps }: any) => {
	if (isServer()) return;
	if (typeof window !== 'undefined' && !(window as any).dataLayer) {
		console.group('trackEvent failed!');
		console.log({ eventName, labelProps });
		console.groupEnd();
		return;
	}
	const allProps = {
		event: eventName,
		...labelProps,
	};
	(window as any).dataLayer.push(allProps);
};

// Cache of last-pushed dataLayer variable values — avoids O(n) array scan on every push.
// Bounded to prevent unbounded memory growth in long-running SPA sessions.
const DATA_LAYER_VAR_CACHE_MAX_SIZE = 64;
const dataLayerVarCache = new Map<string, any>();

export const sendVariableToDataLayer = ({ name, value }: any) => {
	if (isServer()) return;
	if (typeof window !== 'undefined' && !(window as any).dataLayer) {
		console.group('sendVariableToDataLayer failed!');
		console.log({ name, value });
		console.groupEnd();
		return;
	}

	const prevValue = dataLayerVarCache.get(name);
	if (prevValue !== undefined) {
		const isEqual =
			typeof prevValue === 'string'
				? prevValue === value
				: JSON.stringify(prevValue) === JSON.stringify(value);
		if (isEqual) return;
	}

	// Evict oldest entry when cache exceeds limit (LRU-style)
	if (dataLayerVarCache.size >= DATA_LAYER_VAR_CACHE_MAX_SIZE) {
		const oldestKey = dataLayerVarCache.keys().next().value;
		if (oldestKey !== undefined) dataLayerVarCache.delete(oldestKey);
	}
	dataLayerVarCache.set(name, value);
	(window as any).dataLayer.push({
		[name]: value,
	});
};

// @ts-expect-error TS(7031): Binding element 'pageType' implicitly has an 'any'... Remove this comment to see the full error message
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

// @ts-expect-error TS(7031): Binding element 'pageType' implicitly has an 'any'... Remove this comment to see the full error message
export const trackPageLoaded = ({ pageType, ...otherProps }) => {
	trackEvent({
		eventName: `${pageType} Loaded`,
		...otherProps,
	});
};

const trackButtonClick = ({ buttonText, intent }: any) => {
	trackEvent({
		eventName: 'ButtonClicked',
		'Button Text': buttonText,
		Intent: intent,
	});
};

export const trackCheckoutFieldAdded = ({
	fieldName,
	fieldValue,
	triggeredBy = TRIGGERED_BY.USER,
}: any) => {
	if (!fieldValue?.trim()?.length) return;
	trackEvent({
		eventName: 'Checkout Customer Field Added',
		[ANALYTICS_PROPERTIES.FIELD_NAME]: fieldName,
		[ANALYTICS_PROPERTIES.FIELD_VALUE]: fieldValue,
		[ANALYTICS_PROPERTIES.TRIGGERED_BY]: triggeredBy,
	});
};

export const trackCheckoutDropdownClicked = ({
	fieldName,
	dropdownType,
	...properties
}: {
	fieldName?: string;
	dropdownType?: string;
	[x: string]: any;
}) => {
	trackEvent({
		eventName: `${dropdownType} Dropdown Clicked`,
		...(fieldName && { [ANALYTICS_PROPERTIES.FIELD_NAME]: fieldName }),
		...properties,
	});
};

export const trackPaymentFieldAdded = ({
	fieldName,
	paymentType,
	paymentGateway,
	paymentGatewayType,
	selectedPaymentTime,
}: any) => {
	trackEvent({
		eventName: 'Payment Field Added',
		[ANALYTICS_PROPERTIES.FIELD_NAME]: fieldName,
		[ANALYTICS_PROPERTIES.PAYMENT_TYPE]: paymentType,
		[ANALYTICS_PROPERTIES.PAYMENT_GATEWAY]: paymentGateway,
		[ANALYTICS_PROPERTIES.PAYMENT_GATEWAY_TYPE]: paymentGatewayType,
		...(selectedPaymentTime && {
			[ANALYTICS_PROPERTIES.SELECTED_PAYMENT_TIME]: selectedPaymentTime,
		}),
	});
};

/**
 *  These two functions send user attributes to ECommerceAnalytics + other sources
 *  WARNING: Do not send sessionId. It is auto managed.
 * */
export const identifyUser = ({
	emailId = '',
	attributes,
}: {
	emailId?: string;
	attributes?: Record<string, any>;
}) => {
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
			email: (traits as any).email,
			traits,
		});
		(SmartLook as any).identifyUser(traits);
	});
};

const setUserAttributes = (attributes: any) => {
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

export const identifyGuestUser = ({ userFields }: any) => {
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

export const sendUserVariablesToDataLayer = ({ name, userId }: any) => {
	sendVariableToDataLayer({
		name: 'Customer Name',
		value: name,
	});
	sendVariableToDataLayer({
		name: 'User Id',
		value: String(userId),
	});
};

export const trackOrderFailure = (
	bookingRequest: any,
	breakup: any,
	error: any,
) => {
	const { booking, product } = bookingRequest;
	const { id } = booking;
	const pricePayable = Number(getPricePayable(breakup));
	const appliedPromoCode = getAppliedPromoCode(booking) || null;
	const discount = getDiscount(breakup);
	// @ts-expect-error TS(2531): Object is possibly 'null'.
	const orderValue = pricePayable + discount;
	const errorCode = error.code;
	const errorMessage = error.message;
	trackEvent({
		eventName: 'Order Failed',
		'Tour Group ID': id,
		'Flow Type': getAnalyticsFlowType(product),
		'Order Value': orderValue,
		'Coupon Code': appliedPromoCode,
		'Error Code': errorCode,
		'Error Reason': errorMessage,
	});
};

export type trackDateSelectedProps = Record<string, any | undefined>;

export const trackDateSelected = ({
	flowType,
	date,
	prevDate,
	tourId,
	tourIds,
	tgid,
	leadingDays,
	isDefaultDate,
	eventName = 'Experience Date Selected',
	hasDiscount = false,
	availableToursCount,
	...otherProps
}: trackDateSelectedProps) => {
	const properties: trackDateSelectedProps = {
		eventName,
		'Experience Date': date,
		Ranking: tourIds ? tourIds?.indexOf(Number(tourId)) + 1 : null,
		'No of Tours': tourIds?.length ?? null,
		'Tour Group ID': Number(tgid) ?? null,
		'Tour ID': tourId ?? null,
		'Flow Type': flowType,
		'Lead Time Days': leadingDays ?? null,
		'Triggered By': isDefaultDate ? 'Automatic' : 'User',
		'Discounted Seat Available': hasDiscount,
		'Available Tours': availableToursCount ?? null,
		...otherProps,
	};
	if (prevDate) {
		properties['Previous Experience Date'] = prevDate;
		properties['Previous Experience Lead Days'] = countNoOfDaysFromDate(
			date,
			prevDate,
		);
	}
	trackEvent(properties);
};

export const trackMwebDrawer = ({
	isOpen,
	flowType,
	tgid,
	type,
	eventLabelStart,
	...otherProps
}: any) => {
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
}: {
	label?: string;
	tgid?: string | number;
	drawerType?: string | null;
	flowType?: string | null;
	ranking?: any;
	[otherProps: string]: any;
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

export const getExperiencePageEventCommonProperties = (
	product: any,
	currentCityCode?: string,
) => {
	const {
		language: lang,
		id: tgid,
		city: { code },
		listingPrice,
	} = product;
	const { finalPrice, currencyCode, originalPrice } = listingPrice ?? {};

	return {
		[ANALYTICS_PROPERTIES.TGID]: Number(tgid),
		[ANALYTICS_PROPERTIES.CITY]: currentCityCode ?? code,
		[ANALYTICS_PROPERTIES.DISPLAY_PRICE]: finalPrice,
		[ANALYTICS_PROPERTIES.DISPLAY_CURRENCY]: currencyCode,
		[ANALYTICS_PROPERTIES.DISCOUNT]: finalPrice < originalPrice,
		Language: lang,
	};
};

const clearLastVisitedCollectionId = () =>
	remove(ANALYTICS_PROPERTIES.COLLECTION_ID);

const clearLastVisitedCollectionValue = () =>
	remove(ANALYTICS_PROPERTIES.COLLECTION_NAME);

const getFireAdwordConversionParams = ({
	pricePayableUsd,
	itineraryId,
}: any) => {
	return {
		adwords_conversion_value: pricePayableUsd,
		adwords_currency_code: 'USD',
		adwords_order_id: itineraryId,
	};
};

const setBookingFlowVariablesInDataLayer = (
	product: any,
	pricing: any,
	currencyCode: any,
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
		value: getAnalyticsFlowType(product),
	});
};

export const setCustomDimensions = (values: any) => {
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
		layoutType,
		countryName,
		cityDisplayName,
		experimentId,
	} = values;
	const dimensionsMap = {
		[ANALYTICS_PROPERTIES.PLATFORM_NAME]: platform,
		[ANALYTICS_PROPERTIES.SIGNED_IN]: isSignedIn,
		[ANALYTICS_PROPERTIES.HSID]: hsId,
		[ANALYTICS_PROPERTIES.CITY]: currentCity,
		[ANALYTICS_PROPERTIES.CITY_LOCALISED_NAME]: cityDisplayName,
		[ANALYTICS_PROPERTIES.LANGUAGE]: currentLanguage,
		[ANALYTICS_PROPERTIES.PAGE_TYPE]: currentPageType,
		[ANALYTICS_PROPERTIES.LAYOUT_TYPE]: layoutType,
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
		[ANALYTICS_PROPERTIES.COUNTRY]: countryName,
		[ANALYTICS_PROPERTIES.COUNTRY_LOCALISED_NAME]: countryDisplayName,
		[ANALYTICS_PROPERTIES.COLLECTION_ID]: collectionId,
		[ANALYTICS_PROPERTIES.COLLECTION_NAME]: collectionName,
		[ANALYTICS_PROPERTIES.CATEGORY_ID]: categoryId,
		[ANALYTICS_PROPERTIES.CATEGORY_NAME]: categoryName,
		[ANALYTICS_PROPERTIES.SUB_CATEGORY_ID]: subCategoryId,
		[ANALYTICS_PROPERTIES.SUB_CATEGORY_NAME]: subCategoryName,
		[ANALYTICS_PROPERTIES.AVERAGE_RATING]: averageRating,
		[ANALYTICS_PROPERTIES.NO_OF_REVIEWS]: reviewCount,
		[ANALYTICS_PROPERTIES.EXPERIMENT_ID]: experimentId,
		[ANALYTICS_PROPERTIES.SERVICE_NAME]: 'Deimos',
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
export const storeLastVisitedCollection = (collection: any) => {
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

export const getTopProductIds = (productIds: any) => {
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

const getSectionIndex = (target: any) => {
	if (!target) return null;
	if (target.dataset?.sectionRank) return +target.dataset.sectionRank;

	// Check if target contains a core-section-header-container element
	let sectionElement = target;
	if (!target.classList?.contains('core-section-header-container')) {
		sectionElement = target.querySelector('.core-section-header-container');
		if (!sectionElement) return null;
	}

	// Check if the section element already has a rank
	if (sectionElement.dataset?.sectionRank)
		return +sectionElement.dataset.sectionRank;

	const allSections = document.querySelectorAll(
		'.core-section-header-container',
	);
	const currentIndex = Array.from(allSections)
		.map((node, index) => {
			(node as any).dataset.sectionRank = index + 1;
			return node;
		})
		.findIndex(node => sectionElement.isSameNode(node));
	return currentIndex + 1;
};

/**
 * Needs the tracked child element to have
 * `core-section-header-container` className for
 * correct `ranking` calculation.
 */
export const trackSectionViews = (
	eventName: string,
	sectionName: string,
	index?: any,
	otherProps?: any,
) => {
	let hasFiredOnce = false;
	return (ref: any) => {
		if (!index) index = getSectionIndex(ref.current);
		if (hasFiredOnce) return;
		hasFiredOnce = true;
		trackEvent({
			eventName: eventName,
			Ranking: index,
			Section: sectionName,
			...otherProps,
		});
	};
};

export const checkIsMicroband = (mbName?: string) =>
	mbName === 'Headout' ? null : mbName;

const RANK_RANGE_PROPERTY_MAP: Record<string, string> = {
	[SEARCH_ENTITY_TYPE.PRODUCT]:
		ANALYTICS_PROPERTIES.ENTITY_RANK_RANGES_PRODUCT,
	[SEARCH_ENTITY_TYPE.COLLECTION]:
		ANALYTICS_PROPERTIES.ENTITY_RANK_RANGES_COLLECTION,
	[SEARCH_ENTITY_TYPE.CITY]: ANALYTICS_PROPERTIES.ENTITY_RANK_RANGES_CITY,
	[SEARCH_ENTITY_TYPE.CATEGORY]:
		ANALYTICS_PROPERTIES.ENTITY_RANK_RANGES_CATEGORY,
	[SEARCH_ENTITY_TYPE.SUBCATEGORY]:
		ANALYTICS_PROPERTIES.ENTITY_RANK_RANGES_SUBCATEGORY,
};

const AB_TEST_ID_PROPERTY_MAP: Record<string, string> = {
	PRODUCT: ANALYTICS_PROPERTIES.AB_TEST_ID_PRODUCT,
	COLLECTION: ANALYTICS_PROPERTIES.AB_TEST_ID_COLLECTION,
	CITY: ANALYTICS_PROPERTIES.AB_TEST_ID_CITY,
	CATEGORY: ANALYTICS_PROPERTIES.AB_TEST_ID_CATEGORY,
	SUBCATEGORY: ANALYTICS_PROPERTIES.AB_TEST_ID_SUBCATEGORY,
};

const AB_TEST_VARIANT_ID_PROPERTY_MAP: Record<string, string> = {
	PRODUCT: ANALYTICS_PROPERTIES.AB_TEST_VARIANT_ID_PRODUCT,
	COLLECTION: ANALYTICS_PROPERTIES.AB_TEST_VARIANT_ID_COLLECTION,
	CITY: ANALYTICS_PROPERTIES.AB_TEST_VARIANT_ID_CITY,
	CATEGORY: ANALYTICS_PROPERTIES.AB_TEST_VARIANT_ID_CATEGORY,
	SUBCATEGORY: ANALYTICS_PROPERTIES.AB_TEST_VARIANT_ID_SUBCATEGORY,
};

const flattenRankRanges = (
	entityRankRanges: Record<string, number[]>,
): Record<string, number[]> => {
	const result: Record<string, number[]> = {};
	for (const [entityType, prop] of Object.entries(RANK_RANGE_PROPERTY_MAP)) {
		const ranks = entityRankRanges[entityType];
		result[prop] = ranks && ranks.length ? ranks : [];
	}
	return result;
};

const flattenExperimentationInfo = (
	experimentationInfoByType?: TExperimentationInfoByType,
): Record<string, number> => {
	if (!experimentationInfoByType) return {};
	const result: Record<string, number> = {};
	for (const [entityType, expInfo] of Object.entries(
		experimentationInfoByType,
	)) {
		if (!expInfo) continue;
		const abTestIdProp = AB_TEST_ID_PROPERTY_MAP[entityType];
		const variantIdProp = AB_TEST_VARIANT_ID_PROPERTY_MAP[entityType];
		if (abTestIdProp && expInfo.abTestId !== undefined)
			result[abTestIdProp] = expInfo.abTestId;
		if (variantIdProp && expInfo.abTestVariantId !== undefined)
			result[variantIdProp] = expInfo.abTestVariantId;
	}
	return result;
};

const VISIBLE_COUNT_PROPERTY_MAP: Record<string, string> = {
	[SEARCH_ENTITY_TYPE.CITY]: ANALYTICS_PROPERTIES.NUMBER_OF_CITY_SUGGESTIONS,
	[SEARCH_ENTITY_TYPE.PRODUCT]:
		ANALYTICS_PROPERTIES.NUMBER_OF_EXPERIENCE_SUGGESTIONS,
	[SEARCH_ENTITY_TYPE.COLLECTION]:
		ANALYTICS_PROPERTIES.NUMBER_OF_COLLECTION_SUGGESTIONS,
	[SEARCH_ENTITY_TYPE.CATEGORY]:
		ANALYTICS_PROPERTIES.NUMBER_OF_CATEGORY_SUGGESTIONS,
	[SEARCH_ENTITY_TYPE.SUBCATEGORY]:
		ANALYTICS_PROPERTIES.NUMBER_OF_SUBCATEGORY_SUGGESTIONS,
};

const flattenVisibleCounts = (
	visibleCounts: Record<string, number>,
): Record<string, number> => {
	const result: Record<string, number> = {};
	for (const [entityType, prop] of Object.entries(
		VISIBLE_COUNT_PROPERTY_MAP,
	)) {
		result[prop] = visibleCounts[entityType] ?? 0;
	}
	return result;
};

export const trackSearchSuggestionsViewed = ({
	searchLocation,
	query,
	loadTime,
	visibleCounts,
	experimentationInfoByType,
	suggestionsRequestId,
	entityRankRanges,
}: {
	searchLocation: string;
	query: string;
	loadTime: number;
	visibleCounts: Record<string, number>;
	experimentationInfoByType?: TExperimentationInfoByType;
	suggestionsRequestId: string;
	entityRankRanges: Record<string, number[]>;
}) => {
	const numOfSuggestions = Object.values(visibleCounts).reduce(
		(sum, n) => sum + n,
		0,
	);

	trackEvent({
		eventName: ANALYTICS_EVENTS.SEARCH.SUGGESTIONS_VIEWED,
		Placement: searchLocation || '',
		[ANALYTICS_PROPERTIES.NUMBER_OF_SUGGESTIONS]: numOfSuggestions,
		[ANALYTICS_PROPERTIES.QUERY]: query || '',
		...flattenVisibleCounts(visibleCounts),
		[ANALYTICS_PROPERTIES.LOAD_TIME]: loadTime ?? -1,
		...flattenRankRanges(entityRankRanges),
		[ANALYTICS_PROPERTIES.SEARCH_SESSION_ID]: getSearchSessionId() || '',
		[ANALYTICS_PROPERTIES.SUGGESTIONS_REQUEST_ID]:
			suggestionsRequestId || '',
		...flattenExperimentationInfo(experimentationInfoByType),
	});
};

export const handleSearchResultsClick = ({
	rank = -1,
	searchType,
	resultTitle = '',
	query,
	searchLocation,
	experimentationInfoByType,
	suggestionEntityId = '',
	suggestionsRequestId = '',
}: {
	rank?: number | null;
	searchType: string;
	resultTitle?: string | null;
	query: string;
	searchLocation: string;
	experimentationInfoByType?: TExperimentationInfoByType;
	suggestionEntityId?: string | number | null;
	suggestionsRequestId?: string | null;
}) => {
	let suggestionType = searchType;

	switch (searchType) {
		case SEARCH_ENTITY_TYPE.CITY:
			suggestionType = ANALYTICS_PROPERTIES.CITY;
			break;
		case SEARCH_ENTITY_TYPE.COLLECTION:
			suggestionType = ANALYTICS_PROPERTIES.COLLECTION;
			break;
		case SEARCH_ENTITY_TYPE.CATEGORY:
			suggestionType = ANALYTICS_PROPERTIES.CATEGORY;
			break;
		case SEARCH_ENTITY_TYPE.SUBCATEGORY:
			suggestionType = ANALYTICS_PROPERTIES.SUBCATEGORY;
			break;
		case SEARCH_ENTITY_TYPE.PRODUCT:
			suggestionType = ANALYTICS_PROPERTIES.EXPERIENCE;
			break;
		default:
			break;
	}

	trackEvent({
		eventName: ANALYTICS_EVENTS.SEARCH.SUGGESTION_CLICKED,
		[ANALYTICS_PROPERTIES.SUGGESTION_TYPE]: suggestionType || '',
		[ANALYTICS_PROPERTIES.QUERY]: query || '',
		Ranking: rank ?? -1,
		[ANALYTICS_PROPERTIES.SUGGESTION_STATE]:
			resultTitle || ANALYTICS_PROPERTIES.USER_QUERY,
		[ANALYTICS_PROPERTIES.PLACEMENT]: searchLocation || '',
		[ANALYTICS_PROPERTIES.SUGGESTION_ENTITY_ID]: suggestionEntityId ?? '',
		[ANALYTICS_PROPERTIES.SEARCH_SESSION_ID]: getSearchSessionId() || '',
		[ANALYTICS_PROPERTIES.SUGGESTIONS_REQUEST_ID]:
			suggestionsRequestId ?? '',
		...flattenExperimentationInfo(experimentationInfoByType),
	});
};

export const handleSearchBarDropdownEvent = ({
	initialState,
	placement,
	query,
}: {
	initialState?: string;
	placement?: string;
	query?: string;
}) => {
	trackEvent({
		eventName: ANALYTICS_EVENTS.SEARCH.STARTED,
		[ANALYTICS_PROPERTIES.INITIAL_STATE]: initialState ?? '',
		[ANALYTICS_PROPERTIES.PLACEMENT]: placement ?? '',
		[ANALYTICS_PROPERTIES.SEARCH_SESSION_ID]: startSearchSession() || '',
		[ANALYTICS_PROPERTIES.QUERY]: query ?? '',
	});
};

type TOrNull<T> = T | null;

const getCommonUpsellAnalyticsProperties = (
	{
		averageRating = null,
		comboDiscount = null,
		comboTourGroupId = null,
		currency = null,
		finalPrice = null,
		productIndex = null,
		ratingCount = null,
		recommendedProductsCount = null,
	}: {
		averageRating?: TOrNull<number>;
		comboDiscount?: TOrNull<number>;
		comboTourGroupId?: TOrNull<number>;
		currency?: TOrNull<string>;
		finalPrice?: TOrNull<number>;
		productIndex?: TOrNull<number>;
		ratingCount?: TOrNull<number>;
		recommendedProductsCount?: TOrNull<number>;
	},
	customProperties?: { [key: string]: string | number },
) => {
	return {
		[ANALYTICS_PROPERTIES.COMBO_UPSELL.TGID]: comboTourGroupId,
		[ANALYTICS_PROPERTIES.COMBO_UPSELL.COMBO_DISCOUNT]: comboDiscount,
		[ANALYTICS_PROPERTIES.COMBO_UPSELL.CURRENCY]: currency,
		[ANALYTICS_PROPERTIES.COMBO_UPSELL.PRICE]: finalPrice,
		[ANALYTICS_PROPERTIES.COMBO_UPSELL.AVERAGE_RATING]: averageRating,
		[ANALYTICS_PROPERTIES.COMBO_UPSELL.RATING_NO]: ratingCount,
		[ANALYTICS_PROPERTIES.RANKING]: productIndex,
		[ANALYTICS_PROPERTIES.COMBO_UPSELL.COUNT_PRODUCTS]:
			recommendedProductsCount,
		...customProperties,
	};
};

export const trackCityBannerClick = ({
	index,
	link,
}: {
	index: number;
	link?: string;
}) => {
	trackEvent({
		eventName: ANALYTICS_EVENTS.CITY_PAGE_BANNER_CLICKED,
		[ANALYTICS_PROPERTIES.RANKING]: index + 1,
		...(link ? { [ANALYTICS_PROPERTIES.LINK]: link } : {}),
	});
};

const getFingerprintVisitorId = async (extendedResult = true) => {
	try {
		const isProductionEnv =
			isProductionEnvironment() ||
			process.env.NEXT_PUBLIC_BASE_URL?.includes(HEADOUT_DOMAIN);

		const fingerPrintConfig = isProductionEnv
			? FINGERPRINT_CONFIG.LIVE
			: FINGERPRINT_CONFIG.TEST;

		const fingerprint = await FingerprintJS.load({
			apiKey: fingerPrintConfig.PUBLIC_KEY,
			scriptUrlPattern: [
				fingerPrintConfig.SCRIPT_PATTERN,
				FingerprintJS.defaultScriptUrlPattern,
			],
			endpoint: [
				fingerPrintConfig.ENDPOINT,
				FingerprintJS.defaultEndpoint,
			],
		});

		const result = await fingerprint.get({
			extendedResult,
			timeout: 30000,
		});

		return result;
	} catch (error) {
		sendException({
			exception: 'Fingerprint Error',
			hint: {
				extra: {
					error,
				},
			},
			methodName: 'getFingerprintVisitorId',
		});
		trackEvent({
			eventName: 'Fingerprint Error Occurred',
			Error: JSON.stringify(error),
		});

		return null;
	}
};

const trackItineraryEditButtonClicked = (type: string) =>
	trackEvent({
		eventName: 'Itinerary Card Edit Button Clicked',
		[ANALYTICS_PROPERTIES.TYPE]: type,
	});

const trackSectionViewedEvent = (sectionIds: string[], threshold = 0.25) => {
	const observedElements = sectionIds.map(id => document.getElementById(id));
	const observer = new IntersectionObserver(
		entries => {
			entries.forEach(entry => {
				if (entry.isIntersecting) {
					const rank = sectionIds.indexOf(entry.target.id) + 1;
					trackEvent({
						eventName: ANALYTICS_EVENTS.SELECT_PAGE_SECTION_VIEWED,
						[ANALYTICS_PROPERTIES.SECTION]: entry.target.id,
						[ANALYTICS_PROPERTIES.RANKING]: rank,
					});
					observer.unobserve(entry.target);
				}
			});
		},
		{ threshold },
	);

	observedElements.forEach(element => {
		if (element) {
			observer.observe(element);
		}
	});
};

export const createTrackingHandler =
	(eventName: string, additionalProps?: TDlProperty) =>
	(properties?: TDlProperty) =>
		trackEvent({
			eventName,
			...additionalProps,
			...properties,
		});

export const getPinnedReviewsTrackingContext = ({
	product,
	isSelectPage = false,
}: {
	product: Record<string, any>;
	isSelectPage?: boolean;
}) => {
	return {
		onReviewSectionView: createTrackingHandler(
			isSelectPage
				? ANALYTICS_EVENTS.SELECT_PAGE_SECTION_VIEWED
				: ANALYTICS_EVENTS.EXPERIENCE_PAGE_SECTION_VIEWED,
			{
				[ANALYTICS_PROPERTIES.SECTION]: 'Pinned Reviews',
				...getExperiencePageEventCommonProperties(product),
			},
		),
		onSlideChange: createTrackingHandler(
			ANALYTICS_EVENTS.REVIEWS_CAROUSEL_SCROLLED,
			{
				[ANALYTICS_PROPERTIES.SECTION]: 'Pinned Reviews',
				...getExperiencePageEventCommonProperties(product),
			},
		),
		onCardClick: createTrackingHandler(
			ANALYTICS_EVENTS.REVIEW_CARD_CLICKED,
			{
				[ANALYTICS_PROPERTIES.SECTION]: 'Pinned Reviews',
				...getExperiencePageEventCommonProperties(product),
			},
		),
		onSeeAllClick: createTrackingHandler(
			ANALYTICS_EVENTS.SHOW_ALL_REVIEWS_CTA_CLICKED,
			{
				[ANALYTICS_PROPERTIES.SECTION]: 'Pinned Reviews',
				...getExperiencePageEventCommonProperties(product),
			},
		),
	};
};

export const getPinnedReviewsCardTrackingContext = () => {
	return {
		reviewCard: {
			onTranslationToggled: (isTranslated = false) =>
				createTrackingHandler(ANALYTICS_EVENTS.REVIEW_LOC, {
					Translation: isTranslated,
				}),
		},
		onModalOpen: createTrackingHandler(
			ANALYTICS_EVENTS.PINNED_REVIEWS_MODAL_OPENED,
		),
		onModalClose: createTrackingHandler(
			ANALYTICS_EVENTS.PINNED_REVIEWS_MODAL_CLOSED,
		),
		onSwipeSheetOpen: createTrackingHandler(
			ANALYTICS_EVENTS.PINNED_REVIEWS_SWIPESHEET_OPENED,
		),
		onSwipeSheetClose: createTrackingHandler(
			ANALYTICS_EVENTS.PINNED_REVIEWS_SWIPESHEET_CLOSED,
		),
	};
};

export const getPersonaAffinityTrackingContext = (sectionHeading: string) => {
	return {
		onSwiperArrowClick: (props: { direction?: string } = {}) => {
			const direction =
				typeof props.direction === 'string'
					? capitalizeOnlyFirstLetter(props.direction)
					: undefined;
			return trackEvent({
				eventName: ANALYTICS_EVENTS.CAROUSEL.CHEVRON_CLICKED,
				[ANALYTICS_PROPERTIES.DIRECTION]: direction,
				[ANALYTICS_PROPERTIES.SECTION]: sectionHeading,
			});
		},
		onPersonaClick: (
			props: { rank?: number; personaType?: string } = {},
		) => {
			trackEvent({
				eventName: ANALYTICS_EVENTS.PERSONA.SELECTED,
				[ANALYTICS_PROPERTIES.RANKING]: props.rank,
				[ANALYTICS_PROPERTIES.PERSONA_TYPE]: props.personaType,
			});
		},
	};
};

type TProductCommonProperties = {
	primaryCategory: { id: number; displayName: string };
	primaryCollection: { id: number; displayName: string };
	primarySubCategory: { id: number; displayName: string };
	reviewsDetails: { averageRating: number; ratingsCount: number };
};

export const getProductCommonProperties = ({
	primaryCategory,
	primaryCollection,
	primarySubCategory,
	reviewsDetails,
}: TProductCommonProperties) => {
	return {
		...(primaryCategory && {
			[ANALYTICS_PROPERTIES.CATEGORY_ID]: primaryCategory?.id,
			[ANALYTICS_PROPERTIES.CATEGORY_NAME]: primaryCategory?.displayName,
		}),
		...(primarySubCategory && {
			[ANALYTICS_PROPERTIES.SUB_CATEGORY_ID]: primarySubCategory?.id,
			[ANALYTICS_PROPERTIES.SUB_CATEGORY_NAME]:
				primarySubCategory?.displayName,
		}),
		...(primaryCollection && {
			[ANALYTICS_PROPERTIES.COLLECTION_ID]: primaryCollection?.id,
			[ANALYTICS_PROPERTIES.COLLECTION_NAME]:
				primaryCollection?.displayName,
		}),
		...(reviewsDetails && {
			[ANALYTICS_PROPERTIES.AVERAGE_RATING]:
				reviewsDetails?.averageRating,
			[ANALYTICS_PROPERTIES.NUMBER_OF_RATINGS]:
				reviewsDetails?.ratingsCount,
		}),
	};
};

export const trackHelpInitiated = (source: string, screenName: string) => {
	trackEvent({
		eventName: 'Initiate Help',
		[ANALYTICS_PROPERTIES.SOURCE]: source,
		[ANALYTICS_PROPERTIES.SCREEN_NAME]: screenName,
	});
};

export const trackChatInitiated = (source: string, screenName: string) => {
	trackEvent({
		eventName: 'Initiate Chat',
		[ANALYTICS_PROPERTIES.SOURCE]: source,
		[ANALYTICS_PROPERTIES.SCREEN_NAME]: screenName,
	});
};

export const trackEmailInitiated = (source: string, screenName: string) => {
	trackEvent({
		eventName: 'Initiate Email',
		[ANALYTICS_PROPERTIES.SOURCE]: source,
		[ANALYTICS_PROPERTIES.SCREEN_NAME]: screenName,
	});
};

export const trackCallInitiated = (source: string, screenName: string) => {
	trackEvent({
		eventName: 'Initiate Call',
		[ANALYTICS_PROPERTIES.SOURCE]: source,
		[ANALYTICS_PROPERTIES.SCREEN_NAME]: screenName,
	});
};
