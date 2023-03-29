import Router from 'next/router';
import groupBy from 'lodash.groupby';

import { notify } from 'Components/common/notify';

import { trackEvent } from 'Utils/analytics';
import { getScheduleInfo, getTimeSlot } from 'Utils/bookingUtils';
import { getFlowTypeFromCalInv } from 'Utils/calendarUtils';
import {
	formatDurationToHoursMinutes,
	formatTimeLocalised,
	formatUsingDayJS,
	localDateToJsDate,
} from 'Utils/dateUtils';
import { flatten, fromEntries, takeOutKeys } from 'Utils/gen';
import { removeFromCache } from 'Utils/localStorageUtils';
import {
	getAvailableDates,
	getAvailableInventory,
	getDistinctTimes,
	getInventoryWithMinPrice,
	getListingPriceFromPriceProfile,
	getTour,
	validatePaxSelections,
} from 'Utils/pricingUtils';
import {
	getProductMetaDescription,
	getProductPageTitle,
	getURLSlugForEntity,
	hasComboVariantsInPricing,
} from 'Utils/productUtils';
import { redirectTo } from 'Utils/redirectUtils';
import { isReservationFlow } from 'Utils/reserveUtils';
import { getProduct } from 'Utils/stateUtils';
import {
	doesCurrentRouteIncludeString,
	getCouponCodeFromUrl,
	getQueryFromURLByName,
	getStringifiedQueryFromObject,
} from 'Utils/urlUtils';

import {
	ACTIVE_LANGUAGE_CODES,
	ANALYTICS_FLOW_TYPE,
	BOOKING_FLOW_STAGE,
	BOOKING_FLOW_SUBSTAGE,
	BOOKING_FLOW_TYPE,
	BROADWAY_MAX_PAX,
	CITIES_EXCLUDED_FROM_VIEWING_TICKETS,
	CURRENCY_CODES,
	DEVICE_TYPE,
	FLEXIBLE_START_TIME,
	GRAND_PRIX,
	INVENTORY_DURATION_TYPE,
	INVENTORY_START_TYPE,
	INVENTORY_STRUCTURE,
	INVENTORY_TYPE,
	LSCACHE_PARAM,
	NON_BOOKING_FLOW_REGEX,
	PAGE_TYPE,
	PAX_TYPES,
	POST_CHECKOUT_STAGES,
	PROFILE_TYPE,
	QUERY_PARAM_WHITELIST,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

export const getSelectionStateQuery = ({
	date,
	time,
	tourId,
	variantId,
	pax,
	couponCode,
	instantCheckout,
	whitelistedQueryparams = {},
}) => ({
	...(date && { date }),
	...(time && { time }),
	...(tourId && { tourId }),
	...(variantId && { variantId }),
	...pax,
	...(couponCode && { couponCode }),
	...(instantCheckout && {
		instantCheckout: instantCheckout ? '1' : '',
	}),
	...whitelistedQueryparams,
});

export const getBookingFlowRoute = ({
	lang,
	stage,
	date,
	time,
	tourId,
	variantId,
	pax,
	trackConversion,
	source,
	instantCheckout,
	couponCode,
}) => {
	const langPrefix = lang && lang !== 'en' ? '/[lang]' : '';
	const isPostCheckoutStage = POST_CHECKOUT_STAGES.includes(stage);
	const routeWithId = !isPostCheckoutStage ? `/book/[id]` : '';
	const flowStage = isPostCheckoutStage ? `/${stage}` : '/[...slug]';
	const keySuffix = isPostCheckoutStage ? '/[piid]' : '';
	const queryString = getStringifiedQueryFromObject(
		{
			...getSelectionStateQuery({
				date,
				time,
				tourId,
				variantId,
				pax,
				instantCheckout,
				couponCode,
			}),
			...(trackConversion &&
				stage === BOOKING_FLOW_STAGE.CONFIRMATION && {
					trackConversion,
				}),
			...(source && { source }),
			...(stage === BOOKING_FLOW_STAGE.CONFIRMATION && {
				showPaymentDetails: true,
			}),
		},
		{ sort: false },
	);
	const query = queryString ? `?${queryString}` : '';
	return `${langPrefix}${routeWithId}${flowStage}${keySuffix}${query}`;
};

export const getBookingFlowUrl = ({
	id,
	lang,
	stage,
	subStage,
	key,
	date,
	time,
	tourId,
	variantId,
	pax,
	trackConversion,
	source,
	instantCheckout,
	couponCode,
}) => {
	const langPrefix = lang && lang !== 'en' ? `/${lang}` : '';
	const routeWithId = !POST_CHECKOUT_STAGES.includes(stage)
		? `/book/${id}`
		: '';
	const flowSubStage = subStage ? `/${subStage}` : '';
	const flowStage = stage ? `/${stage}${flowSubStage}` : '';
	const keySuffix = key ? `/${key}` : '';
	const queryString = getStringifiedQueryFromObject(
		{
			...getSelectionStateQuery({
				date,
				time,
				tourId,
				variantId,
				pax,
				instantCheckout,
				couponCode,
			}),
			...(trackConversion &&
				stage === BOOKING_FLOW_STAGE.CONFIRMATION && {
					trackConversion,
				}),
			...(source && { source }),
		},
		{ sort: false },
	);
	const query = queryString ? `?${queryString}` : '';
	return `${langPrefix}${routeWithId}${flowStage}${keySuffix}${query}`;
};

export const bookingFlowPush = ({
	id,
	lang,
	stage,
	subStage,
	key,
	date,
	time,
	tourId,
	variantId,
	pax,
	trackConversion,
	source,
	instantCheckout,
	couponCode,
}) => {
	const nextRoute = getBookingFlowRoute({
		lang,
		stage,
		subStage,
		date,
		time,
		tourId,
		variantId,
		pax,
		trackConversion,
		source,
		instantCheckout,
		couponCode,
	});
	const nextUrl = getBookingFlowUrl({
		id,
		lang,
		stage,
		subStage,
		key,
		date,
		time,
		tourId,
		variantId,
		pax,
		trackConversion,
		source,
		instantCheckout,
		couponCode,
	});
	Router.push(nextRoute, nextUrl);
};

export const bookingFlowReplace = ({
	id,
	lang,
	stage,
	subStage,
	key,
	date,
	time,
	tourId,
	variantId,
	pax,
	trackConversion,
	source,
	couponCode,
}) => {
	const newRoute = getBookingFlowRoute({
		lang,
		stage,
		subStage,
		date,
		time,
		tourId,
		variantId,
		pax,
		trackConversion,
		source,
		couponCode,
	});
	const newUrl = getBookingFlowUrl({
		id,
		lang,
		stage,
		subStage,
		key,
		date,
		time,
		tourId,
		variantId,
		pax,
		trackConversion,
		source,
		couponCode,
	});
	Router.replace(newRoute, newUrl);
};

export const isBookingStageValid = stage => {
	return stage && Object.values(BOOKING_FLOW_STAGE).includes(stage);
};

export const doesStageHaveASecureLink = stage =>
	POST_CHECKOUT_STAGES.includes(stage);

export const isCityExcludedFromViewingTickets = currentCityCode =>
	CITIES_EXCLUDED_FROM_VIEWING_TICKETS.includes(currentCityCode);

export const isFirstVisitToSecureLink = ({ itineraryDetails, stage }) =>
	doesStageHaveASecureLink(stage) && !itineraryDetails;

export const getCurrentBookingStage = location => {
	let pathname = location.asPath;
	if (pathname.indexOf('?')) {
		pathname = pathname.split('?')[0];
	}
	const pathArray = pathname.split('/');
	let stage =
		doesStageHaveASecureLink(pathArray[pathArray.length - 1]) ||
		pathArray.includes(BOOKING_FLOW_SUBSTAGE.PAX) ||
		pathArray.includes(BOOKING_FLOW_SUBSTAGE.TIME)
			? pathArray[pathArray.length - 3]
			: pathArray[pathArray.length - 2];

	return isBookingStageValid(stage) ? stage : '';
};

export const isBookingFlowPage = ({ currentPage, location }) => {
	return (
		currentPage === PAGE_TYPE.BOOKING ||
		Boolean(getCurrentBookingStage(location))
	);
};

export const isNonBookingFlowPage = location =>
	NON_BOOKING_FLOW_REGEX.test(location.asPath);

export const hideFooterOnMobileBookingFlow = ({ location }) =>
	getCurrentBookingStage(location) !== BOOKING_FLOW_STAGE.CONFIRMATION;

export const hideMobileStickyFooter = ({ currentPage, location }) =>
	currentPage === PAGE_TYPE.EXPERIENCE ||
	doesCurrentRouteIncludeString('buy-gift-credits', location) ||
	doesCurrentRouteIncludeString('supply-partner', location) ||
	(isBookingFlowPage({ currentPage, location }) &&
		hideFooterOnMobileBookingFlow({ location })) ||
	doesCurrentRouteIncludeString('/profile/booking', location) ||
	doesCurrentRouteIncludeString('/audio-guide', location) ||
	(doesCurrentRouteIncludeString('/search', location) &&
		currentPage !== PAGE_TYPE.SEARCH_LIST) ||
	doesCurrentRouteIncludeString('/confirmation', location);

export const getTitle = ({ store, params }) => {
	getProductPageTitle(getProduct(store.getState(), params.id));
};

export const getCanonicalUrl = ({ store, params }) => {
	getURLSlugForEntity({
		product: getProduct(store.getState(), params.id),
		paramLang: params.lang,
	});
};

export const getMetaDescription = ({ store, params }) => {
	getProductMetaDescription(getProduct(store.getState(), params.id));
};

export const getMinPriceOfTourId = (tourId, pricing, selectedDate) => {
	if (!tourId || !selectedDate) return Number.MAX_SAFE_INTEGER;
	const { inventoryMap } = pricing;
	const availabilities = inventoryMap?.[selectedDate]?.[tourId];
	if (!availabilities) return Number.MAX_SAFE_INTEGER;
	const inventory = getInventoryWithMinPrice(availabilities);
	return getListingPriceFromPriceProfile(inventory?.priceProfile);
};

export const getNextDatesAvailable = (id, pricing, selectedDate) => {
	const { sortedInventoryDates, inventoryMap } = pricing;
	let nextDatesAvailable = [];
	sortedInventoryDates.forEach(date => {
		if (date > selectedDate && inventoryMap?.[date]?.[id]) {
			const isAvailable = inventoryMap?.[date]?.[id].length > 0;
			if (isAvailable) {
				nextDatesAvailable.push(date);
			}
		}
	});
	return nextDatesAvailable;
};

export const getFirstAvailableTimeAcrossTours = (
	pricing,
	selectedDate,
	selectedTime,
) =>
	selectedTime === FLEXIBLE_START_TIME
		? Object.keys(
				groupBy(
					flatten(pricing?.inventoryMapByDateTime?.[selectedDate]),
					'startTime',
				),
		  )?.[0]
		: selectedTime;

export const getFirstAvailableTimeInTour = (
	pricing,
	selectedDate,
	selectedTourId,
	selectedTime,
) =>
	selectedTime === FLEXIBLE_START_TIME &&
	pricing?.inventoryMap?.[selectedDate]?.[selectedTourId]?.[0]?.startTime
		? pricing?.inventoryMap?.[selectedDate]?.[selectedTourId]?.[0]
				?.startTime
		: selectedTime;

export const getFirstAvailableTimeInTourDate = (
	pricing,
	tourId,
	selectedDate,
	selectedTime,
) =>
	selectedTime === FLEXIBLE_START_TIME
		? Object.keys(
				groupBy(
					pricing?.inventoryMapByTourDate?.[tourId]?.[selectedDate],
					'startTime',
				),
		  )?.[0]
		: selectedTime;

export const getTourList = (pricing, selectedDate) => {
	const { inventoryMap, tourMap } = pricing || {};
	const allKeys = tourMap ? takeOutKeys(tourMap) : [];
	let availableKeys;
	let unavailableKeys;
	if (selectedDate) {
		const datedInventory = inventoryMap?.[selectedDate];
		availableKeys = datedInventory ? takeOutKeys(datedInventory) : allKeys;
		unavailableKeys = allKeys.filter(x => availableKeys.indexOf(x) === -1);
	} else {
		availableKeys = allKeys;
		unavailableKeys = [];
	}
	// Sort keys to match server and client rendering
	availableKeys = availableKeys.sort(
		(a, b) =>
			getMinPriceOfTourId(a, pricing, selectedDate) -
			getMinPriceOfTourId(b, pricing, selectedDate),
	);
	unavailableKeys = unavailableKeys.sort((a, b) => Number(a) - Number(b));
	const tourObjectList = [];
	availableKeys.forEach(item => {
		tourObjectList.push({
			id: item,
			isAvailable: true,
			nextAvailable: '',
		});
	});
	unavailableKeys.forEach(item => {
		const nextDatesAvailable = getNextDatesAvailable(
			item,
			pricing,
			selectedDate,
		);
		let nextAvailable = '';
		let nextAvailableJsDate;
		if (nextDatesAvailable.length > 0) {
			nextAvailable = nextDatesAvailable?.[0];
			nextAvailableJsDate = nextAvailable;
			const dateTime = localDateToJsDate(nextAvailable);
			nextAvailable = formatUsingDayJS(dateTime, 'ddd, D MMM');
		}
		tourObjectList.push({
			id: item,
			isAvailable: false,
			nextAvailable,
			nextAvailableJsDate,
		});
	});
	return tourObjectList;
};

/**
 * @param tour
 * @param inventory
 * @returns formatted startTime, endTime, duration
 */
export const getSchedule = (tour, inventory) => {
	if (inventory && tour) {
		const { startTime, endTime } = inventory;
		const { duration } = tour;
		return {
			startTime: formatTimeLocalised(startTime),
			endTime: formatTimeLocalised(endTime),
			duration: formatDurationToHoursMinutes(duration),
		};
	}
	return {
		startTime: null,
		endTime: null,
		duration: tour?.duration,
	};
};

export const isFlexiProduct = pricing => {
	const tours = pricing?.tours;
	return tours?.some(
		tour =>
			tour?.inventoryType ===
				INVENTORY_TYPE.FLEXIBLE_START_FIXED_DURATION ||
			tour?.inventoryType ===
				INVENTORY_TYPE.FLEXIBLE_START_FLEXIBLE_DURATION,
	);
};

/* Mixed type: has both Flexi and Non Flexi */
export const isMixedInventoryType = ({ tours }) => {
	const hasFlexi = isFlexiProduct({ tours });
	const hasNonFlexi = !!tours.find(
		({ inventoryType }) =>
			inventoryType === INVENTORY_TYPE.FIXED_START_FLEXIBLE_DURATION ||
			inventoryType === INVENTORY_TYPE.FIXED_START_FIXED_DURATION,
	);
	return hasFlexi && hasNonFlexi;
};

export const isFlexiProductByInventoryType = inventoryType =>
	inventoryType === INVENTORY_TYPE.FLEXIBLE_START_FIXED_DURATION ||
	inventoryType === INVENTORY_TYPE.FLEXIBLE_START_FLEXIBLE_DURATION;

export const getInventoryType = tour => tour?.inventoryType;

export const isFlexiStart = tour => {
	const inventoryType = tour?.inventoryType;
	return inventoryType.startsWith(INVENTORY_START_TYPE.FLEXIBLE_START);
};

export const isFlexiDuration = tour => {
	const inventoryType = tour?.inventoryType;
	return inventoryType.endsWith(INVENTORY_DURATION_TYPE.FLEXIBLE_DURATION);
};

export const isSingleDateProduct = inventoryStructure =>
	inventoryStructure.startsWith('SD');

export const isSingleTimeProduct = inventoryStructure =>
	inventoryStructure.includes('ST');

export const isSingleTourProduct = inventoryStructure =>
	inventoryStructure.includes('St');

export const isMultiTourProduct = inventoryStructure =>
	inventoryStructure.includes('Mt');

export const isUnavailableProduct = inventoryStructure =>
	inventoryStructure === INVENTORY_STRUCTURE.UNAVAILABLE;

export const isSingleTimeMultiTourProduct = inventoryStructure =>
	isSingleTimeProduct(inventoryStructure) &&
	isMultiTourProduct(inventoryStructure);

export const getFlexiTours = tourMap => {
	let flexiTours = {};
	for (const tourId in tourMap) {
		const item = tourMap[tourId];
		const inventoryType = item?.[0]?.inventoryType;
		if (
			inventoryType === INVENTORY_TYPE.FLEXIBLE_START_FIXED_DURATION ||
			inventoryType === INVENTORY_TYPE.FLEXIBLE_START_FLEXIBLE_DURATION
		)
			flexiTours[tourId] = item;
	}
	return flexiTours;
};

export const isFlexiTour = (tourMap, tourId) => {
	const inventoryType = tourMap?.[String(tourId)]?.[0]?.inventoryType;
	return (
		inventoryType === INVENTORY_TYPE.FLEXIBLE_START_FIXED_DURATION ||
		inventoryType === INVENTORY_TYPE.FLEXIBLE_START_FLEXIBLE_DURATION
	);
};

export const isSeatmap = pricing => {
	if (!pricing) return null;
	const { seatmapEmbeddedUrl } = pricing;
	return !!seatmapEmbeddedUrl;
};

export const hasSeatingChart = pricing => {
	if (!pricing) return null;
	const { seatingChartUpload } = pricing;
	return !!seatingChartUpload;
};

export const hasSeatmapEmbeddedUrl = pricing => {
	const { seatmapEmbeddedUrl } = pricing;
	return !!seatmapEmbeddedUrl;
};

export const isFixedTypeProduct = pricing =>
	!isSeatmap(pricing) &&
	!hasSeatingChart(pricing) &&
	!isFlexiProduct(pricing);

export const getConfirmationStage = () => {
	return BOOKING_FLOW_STAGE.CONFIRMATION;
};

export const getFlowType = (pricing, product) => {
	if (pricing) {
		if (hasSeatmapEmbeddedUrl(pricing)) {
			return BOOKING_FLOW_TYPE.SEATMAP;
		} else if (hasSeatingChart(pricing)) {
			return product && isReservationFlow(product)
				? BOOKING_FLOW_TYPE.RESERVATION
				: BOOKING_FLOW_TYPE.SVG;
		}
	}
	if (product && isTourGroupOpenDated(product))
		return BOOKING_FLOW_TYPE.OPEN_DATED;
	return BOOKING_FLOW_TYPE.NORMAL;
};

export const getAnalyticsFlowType = (pricing, product) => {
	const { inventoryStructure } = pricing;
	if (hasComboVariantsInPricing(pricing)) return ANALYTICS_FLOW_TYPE.COMBO;

	const flowType = getFlowType(pricing, product);
	switch (flowType) {
		case BOOKING_FLOW_TYPE.SEATMAP:
			return ANALYTICS_FLOW_TYPE.HIFI_SEATMAP;
		case BOOKING_FLOW_TYPE.SVG:
		case BOOKING_FLOW_TYPE.RESERVATION:
			return ANALYTICS_FLOW_TYPE.LOFI_SEATMAP;
		case BOOKING_FLOW_TYPE.OPEN_DATED:
			return isSingleTourProduct(inventoryStructure)
				? ANALYTICS_FLOW_TYPE.OPEN_DATED_NO_VARIANT
				: ANALYTICS_FLOW_TYPE.OPEN_DATED_MULTI_VARIANT;
		default:
			return !isSingleTourProduct(inventoryStructure)
				? ANALYTICS_FLOW_TYPE.MULTI_TOUR
				: ANALYTICS_FLOW_TYPE.SINGLE_TOUR;
	}
};

export const getInitialBookingStage = pricing => {
	if (isSeatmap(pricing)) {
		return BOOKING_FLOW_STAGE.SEATMAP_SELECT;
	} else if (hasSeatingChart(pricing)) {
		return BOOKING_FLOW_STAGE.SVG_SELECT;
	}
	return BOOKING_FLOW_STAGE.SELECT;
};

export const resetBookingFlow = ({ id, lang, pricing }) => {
	bookingFlowReplace({
		id,
		lang: lang === 'en' ? '' : lang,
		stage: pricing ? getInitialBookingStage(pricing) : null,
	});
};

export const skipDateSelection = flowStage => {
	if (flowStage === BOOKING_FLOW_STAGE.SVG_SELECT) {
		return BOOKING_FLOW_STAGE.SVG_VARIANT;
	} else if (flowStage === BOOKING_FLOW_STAGE.SEATMAP_SELECT) {
		return BOOKING_FLOW_STAGE.SEATMAP_VARIANT;
	}
	return flowStage;
};

export const getDesktopFlowStage = (
	flowType,
	validSelectionInfo,
	booking,
	isMultivariant,
) => {
	const { date, time, tourId, isPaxOnSelectPage } = validSelectionInfo;
	const { selectedDate } = booking;
	let flowStage;
	if (
		(date &&
			time &&
			tourId &&
			flowType !== BOOKING_FLOW_TYPE.SEATMAP &&
			!isPaxOnSelectPage) ||
		(flowType === BOOKING_FLOW_TYPE.OPEN_DATED && !isMultivariant)
	) {
		flowStage = BOOKING_FLOW_STAGE.CHECKOUT;
	} else {
		flowStage = BOOKING_FLOW_STAGE.SELECT;
		if (
			flowType &&
			![
				BOOKING_FLOW_TYPE.RESERVATION,
				BOOKING_FLOW_TYPE.OPEN_DATED,
			].includes(flowType)
		) {
			flowStage = `${flowType}-${flowStage}`;
		}
	}

	if (date || selectedDate) {
		flowStage = skipDateSelection(flowStage);
	}
	return flowStage;
};

export const getMobileFlowStage = (
	flowType,
	validSelectionInfo,
	booking,
	isMultivariant,
) => {
	const { date, time, tourId, pax } = validSelectionInfo;
	const { selectedDate, selectedTime } = booking;
	let flowStage;
	if (date && time && tourId && pax) {
		flowStage = BOOKING_FLOW_STAGE.CHECKOUT;
	} else {
		flowStage = BOOKING_FLOW_STAGE.SELECT;
	}
	if (
		flowType &&
		!(
			flowType === BOOKING_FLOW_TYPE.SVG &&
			flowStage === BOOKING_FLOW_STAGE.CHECKOUT
		) &&
		flowType !== BOOKING_FLOW_TYPE.RESERVATION &&
		flowType !== BOOKING_FLOW_TYPE.OPEN_DATED
	) {
		flowStage = `${flowType}-${flowStage}`;
	}
	if (
		(date || selectedDate) &&
		(flowType === BOOKING_FLOW_TYPE.SVG || time || selectedTime)
	) {
		flowStage = skipDateSelection(flowStage);
	}
	if (date && tourId && !pax && flowType !== BOOKING_FLOW_TYPE.SEATMAP) {
		const subStage = time
			? BOOKING_FLOW_SUBSTAGE.PAX
			: BOOKING_FLOW_SUBSTAGE.TIME;
		flowStage = `${flowStage}/${subStage}`;
	}
	if (flowType === BOOKING_FLOW_TYPE.OPEN_DATED && !pax) {
		flowStage = `${BOOKING_FLOW_STAGE.CHECKOUT}/${BOOKING_FLOW_SUBSTAGE.PAX}`;
		if (isMultivariant && !(date || time || pax)) {
			flowStage = BOOKING_FLOW_STAGE.SELECT;
		}
	}
	return flowStage;
};

export const getRoutingInfo = (
	id,
	pricing,
	booking,
	validSelectionInfo = {},
	inventoryData = null,
	product,
	deviceType,
) => {
	const { selectedVariantId, selectedDate, selectedTime, selectedTourId } =
		booking;
	const flowType =
		inventoryData && !isReservationFlow(product)
			? getFlowTypeFromCalInv(inventoryData)
			: getFlowType(pricing, product);

	const isMultivariant = product?.variants?.length > 1;

	let flowStage;
	if (deviceType === DEVICE_TYPE.DESKTOP) {
		flowStage = getDesktopFlowStage(
			flowType,
			validSelectionInfo,
			booking,
			isMultivariant,
		);
	} else {
		flowStage = getMobileFlowStage(
			flowType,
			validSelectionInfo,
			booking,
			isMultivariant,
		);
	}
	const { lang, variantId, date, time, tourId } = validSelectionInfo;
	const langPrefix = lang && lang !== 'en' ? `/${lang}` : '';
	return {
		route: getBookingFlowRoute({ lang, stage: flowStage }),
		pathname: `${langPrefix}/book/${id}/${flowStage}`,
		query: {
			variantId: variantId || selectedVariantId,
			date: date || selectedDate,
			time: time || selectedTime,
			tourId: tourId || selectedTourId,
		},
	};
};

export const getQueryStringFromObject = (queryObj = {}) =>
	Object.keys(queryObj)
		.map(key => key + '=' + queryObj[key])
		.join('&');

export const routeToBookingFlow = (
	id,
	pricing,
	booking,
	selectionInfo,
	reload,
	inventoryData = null,
	product,
) => {
	const { lang } = selectionInfo;
	const { route, pathname, query } = !inventoryData
		? getRoutingInfo(
				id,
				pricing,
				booking,
				{
					lang,
				},
				null,
				product,
		  )
		: getRoutingInfo(
				id,
				{},
				booking,
				{
					lang,
				},
				inventoryData,
				product,
		  );
	const sanitizedQuery = fromEntries(
		Object.entries(query).filter(([_key, value]) => !!value),
	);
	const queryString = getQueryStringFromObject(sanitizedQuery);
	const suffix = queryString ? `?${queryString}` : '';
	const nextRoute = `${route}${suffix}`;
	const nextUrl = `${pathname}${suffix}`;
	if (reload) {
		const { origin } = window.location;
		window.location = `${origin}${pathname}?${queryString}`;
	} else {
		Router.push(nextRoute, nextUrl);
	}
};

export const replaceRouteToBookingFlow = (
	id,
	pricing,
	booking,
	selectionInfoFromUrl,
	isServer,
	res,
) => {
	const { date, time, tourId, pax, location } = selectionInfoFromUrl;
	const couponCode = getCouponCodeFromUrl(location);
	const { route, pathname } = getRoutingInfo(
		id,
		pricing,
		booking,
		selectionInfoFromUrl,
	);
	const selectionState = getSelectionStateQuery({
		date,
		time,
		tourId,
		pax,
		couponCode,
	});
	const queryString = getQueryStringFromObject(selectionState);
	const query = queryString ? `?${queryString}` : '';
	const newRoute = `${route}${query}`;
	const newLocation = `${pathname}${query}`;
	if (isServer) {
		return redirectTo(res, newLocation);
	}
	Router.push(newRoute, newLocation);
};

export const getCorrectRouteToBookingFlow = (
	id,
	pricing,
	booking,
	selectionInfoFromUrl,
	product,
	deviceType,
) => {
	const { variantId, date, time, tourId, pax, location } =
		selectionInfoFromUrl;
	const couponCode = getCouponCodeFromUrl(location);
	const whitelistedQueryparams = QUERY_PARAM_WHITELIST.reduce(
		(acc, queryParam) => {
			const queryValue = getQueryFromURLByName(location, queryParam);
			if (!queryValue) return acc;
			return {
				...acc,
				[queryParam]: queryValue,
			};
		},
		{},
	);
	const { route, pathname } = getRoutingInfo(
		id,
		pricing,
		booking,
		selectionInfoFromUrl,
		null,
		product,
		deviceType,
	);
	const selectionState = getSelectionStateQuery({
		variantId,
		date,
		time,
		tourId,
		pax,
		couponCode,
		whitelistedQueryparams,
	});
	const queryString = getQueryStringFromObject(selectionState);
	const query = queryString ? `?${queryString}` : '';
	return {
		calculatedRoute: `${pathname}${query}`,
		calculatedHref: pathname,
		calculatedPagesRoute: `${route}${query}`,
	};
};

export const hasValidCurrencyCode = (currency, currentCurrencyCode) =>
	currency &&
	CURRENCY_CODES.includes(currency) &&
	currentCurrencyCode !== currency;

export const hasValidLanguageCode = (language, currentLanguageCode) =>
	language &&
	ACTIVE_LANGUAGE_CODES.includes(language) &&
	currentLanguageCode !== language;

export const hasValidSourcePiid = piid => !!piid;

export const hasValidCouponCode = couponCode => !!couponCode;

export const hasValidVariant = (pricing, variantId) =>
	pricing?.variantIds?.includes(Number(variantId));

export const checkVariantIdValidity = (product, variantId) =>
	product?.variants?.some(variant => variant?.id === Number(variantId)) ||
	null;

export const hasValidDate = (tourMinInventoryData, date) => {
	const { sortedInventoryDates } = tourMinInventoryData ?? {};
	return sortedInventoryDates?.includes(date);
};

export const validateDateSelection = (inventoryData, date) =>
	hasValidDate(inventoryData, date) ? date : null;

export const hasValidTourDate = (tourMinInventoryData, date) => {
	const { sortedInventoryDates } = tourMinInventoryData;
	return sortedInventoryDates?.includes(date);
};

export const validateTourDateSelection = (inventoryData, date) =>
	hasValidTourDate(inventoryData, date) ? date : null;

export const hasValidTime = (pricing, date, time) => {
	const inventoryMapByDateTime = pricing?.inventoryMapByDateTime;
	return (
		inventoryMapByDateTime?.[date]?.[time] ||
		(isFlexiProduct(pricing) && time === FLEXIBLE_START_TIME)
	);
};

export const validateTimeSelection = (pricing, date, time) =>
	hasValidTime(pricing, date, time) ? time : null;

export const hasValidTourTime = (pricing, date, time, tourId) => {
	const { inventoryMapByTourDate } = pricing;
	return (
		inventoryMapByTourDate?.[Number(tourId)]?.[date]?.some(
			inv => inv?.startTime === time,
		) ||
		(isFlexiProduct(pricing) && time === FLEXIBLE_START_TIME)
	);
};

export const validateTourTimeSelection = (pricing, date, time, tourId) =>
	hasValidTourTime(pricing, date, time, tourId) ? time : null;

export const hasValidTourUnderTime = (pricing, date, time, tour) => {
	const tourId = Number(tour);
	const inventoryMapByDateTime = pricing?.inventoryMapByDateTime;
	if (
		hasValidTime(pricing, date, time) &&
		inventoryMapByDateTime?.[date]?.[time]
	) {
		return inventoryMapByDateTime?.[date]?.[time].some(tours => {
			const { tourId: invTourId } = tours;
			return tourId === invTourId;
		});
	}
	return false;
};

export const hasValidTour = (pricing, date, tour) => {
	const tourId = Number(tour);
	const tourList = getTourList(pricing, date, false, true);
	return !!tourList.find(
		({ id: validTourId, isAvailable }) =>
			tourId === Number(validTourId) && isAvailable,
	);
};

export const hasValidTimeUnderTour = (pricing, date, tour, time) => {
	if (hasValidTour(pricing, date, tour)) {
		const inventoryMap = pricing?.inventoryMap;
		if (inventoryMap?.[date]?.[tour]) {
			return (
				inventoryMap?.[date]?.[tour].some(tour => {
					const startTime = tour?.startTime;
					return startTime === time;
				}) ||
				(isFlexiProduct(pricing) && time === FLEXIBLE_START_TIME)
			);
		}
	}
	return false;
};

export const hasValidPax = people => {
	return (
		people &&
		((people.selectionMap && Object.keys(people.selectionMap).length) ||
			people.groupSize)
	);
};

export const getValidPax = (pricing, date, time, tour, pax) => {
	if (!pax || !Object.entries(pax).length) {
		return null;
	}
	if (
		hasValidTourUnderTime(pricing, date, time, tour) &&
		hasValidTimeUnderTour(pricing, date, tour, time)
	) {
		const inventoryMapByDateTime = pricing?.inventoryMapByDateTime;
		const tourId = Number(tour);
		const inventorySlot = inventoryMapByDateTime?.[date]?.[time].find(
			tours => {
				const { tourId: invTourId } = tours;
				return tourId === invTourId;
			},
		);
		if (inventorySlot) {
			const {
				priceProfile: { priceProfileType, groups, persons },
				paxAvailability,
				paxValidation,
			} = inventorySlot;
			if (priceProfileType === PROFILE_TYPE.PER_PERSON) {
				const personTypes = persons.map(person => person?.type);
				const selections = fromEntries(
					Object.entries(pax)
						.map(([paxType, paxSelections]) => [
							paxType.toUpperCase(),
							Number(paxSelections),
						])
						.filter(([paxType]) => personTypes.includes(paxType)),
				);
				const { isValid: isPaxSelectionValid } = validatePaxSelections({
					selectionMap: selections,
					paxAvailability,
					paxValidation,
					tour: getTour(pricing, tourId),
				});

				if (isPaxSelectionValid) {
					return {
						groupSize: 0,
						selectionMap: selections,
					};
				}
			} else if (priceProfileType === PROFILE_TYPE.PER_GROUP) {
				const groupSizes = groups.map(group => group?.people);
				const groupSizeSelection = Number(pax.groupSize);
				const { minPax, maxPax } =
					paxValidation?.[PAX_TYPES.GROUP] ?? {};
				if (
					groupSizeSelection &&
					groupSizes.includes(groupSizeSelection) &&
					groupSizeSelection >= minPax &&
					groupSizeSelection <= maxPax
				) {
					return {
						groupSize: groupSizeSelection,
						selectionMap: {},
					};
				}
			}
		}
	}
	return null;
};

export const getValidBroadwayPax = (pricing, date, time, pax) => {
	if (!pax || !Object.entries(pax).length) {
		return null;
	}

	if (hasValidTime(pricing, date, time)) {
		const inventoryMapByDateTime = pricing?.inventoryMapByDateTime;
		const defaultInventorySlot =
			inventoryMapByDateTime?.[date]?.[time]?.[0];
		if (defaultInventorySlot) {
			const {
				priceProfile: { priceProfileType, persons },
			} = defaultInventorySlot;
			if (priceProfileType === PROFILE_TYPE.PER_PERSON) {
				const personTypes = persons.map(person => person?.type);
				const selections = fromEntries(
					Object.entries(pax)
						.map(([paxType, paxSelections]) => [
							paxType.toUpperCase(),
							Number(paxSelections),
						])
						.filter(
							([paxType, paxSelections]) =>
								personTypes.includes(paxType) &&
								paxSelections > 0 &&
								paxSelections <= BROADWAY_MAX_PAX,
						),
				);

				if (selections && Object.keys(selections).length > 0) {
					return {
						groupSize: 0,
						selectionMap: selections,
					};
				}
			}
		}
	}
	return null;
};

export const getValidTourPax = (pricing, variant, tourId, date, time, pax) => {
	if (
		!pax ||
		!Object.entries(pax).length ||
		!hasValidTourTime(pricing, date, time, tourId)
	) {
		return null;
	}
	const inventoryMapByTourDate = pricing?.inventoryMapByTourDate;
	const tour = getTour(pricing, Number(tourId));
	const inventorySlot = inventoryMapByTourDate?.[tourId]?.[date]?.find(
		inv => inv?.startTime === time,
	);

	if (!inventorySlot) return null;
	const {
		priceProfile: { priceProfileType, groups, persons },
		paxAvailability,
		paxValidation,
	} = inventorySlot;
	if (priceProfileType === PROFILE_TYPE.PER_PERSON) {
		const personTypes = persons.map(person => person?.type);
		const selections = fromEntries(
			Object.entries(pax)
				.map(([paxType, paxSelections]) => [
					paxType.toUpperCase(),
					Number(paxSelections),
				])
				.filter(([paxType]) => personTypes.includes(paxType)),
		);
		const totalPaxSelections = Object.values(selections).reduce(
			(totalPax, paxPerPerson) => totalPax + Number(paxPerPerson),
			0,
		);
		const { isValid: isPaxSelectionValid } = validatePaxSelections({
			selectionMap: selections,
			paxAvailability,
			paxValidation,
			tour,
		});
		if (totalPaxSelections && isPaxSelectionValid) {
			return {
				groupSize: 0,
				selectionMap: selections,
			};
		}
	} else if (priceProfileType === PROFILE_TYPE.PER_GROUP) {
		const groupSizes = groups.map(group => group?.people);
		const groupSizeSelection = Number(pax.groupSize);
		const { minPax, maxPax } = paxValidation?.[PAX_TYPES.GROUP] ?? {};
		if (
			groupSizeSelection &&
			groupSizes.includes(groupSizeSelection) &&
			groupSizeSelection >= minPax &&
			groupSizeSelection <= maxPax
		) {
			return {
				groupSize: groupSizeSelection,
				selectionMap: {},
			};
		}
	}
	return null;
};

export const getDefaultPaxType = pricing => {
	const { inventoryMapByDate } = pricing;
	const firstInventorySlot = Object.values(inventoryMapByDate)?.[0]?.[0];

	if (firstInventorySlot) {
		const {
			priceProfile: { priceProfileType, persons },
		} = firstInventorySlot;
		if (priceProfileType === PROFILE_TYPE.PER_PERSON) {
			return persons?.[0]?.type;
		}
	}

	return null;
};

export const hasValidPricingInLimitedInventoryData = pricing => {
	const availableDatesinStore = getAvailableDates(pricing);
	return availableDatesinStore?.length > 0;
};

export const getBookButtonText = () => strings.CPCB_CONFIRM_N_PAY;

export const isMultiTourVariant = (pricing, variantId) =>
	pricing?.variants?.find(variant => variant?.id === Number(variantId))?.tours
		?.length > 1;

export const isComboVariant = (pricing, variantId) =>
	isMultiTourVariant(pricing, variantId);

export const isComboVariantFromProduct = (product, variantId) =>
	isMultiTourVariant(product, variantId);

export const getBookingFlowRoutes = ({ id, lang, query, stage, source }) => {
	const queryString = getQueryStringFromObject(query);
	const hrefSuffix = source === 'index' ? stage : '[...slug]';
	const href = lang
		? `/[lang]/book/[id]/${hrefSuffix}`
		: `/book/[id]/${hrefSuffix}`;
	const langParam = lang ? `/${lang}` : '';
	const path = `${langParam}/book/${id}/${stage}`;
	const querySuffix = queryString ? `?${queryString}` : '';
	const calculatedRoute = `${path}${querySuffix}`;
	const calculatedPagesRoute = `${href}${querySuffix}`;
	return {
		calculatedRoute,
		calculatedHref: href,
		calculatedPagesRoute,
	};
};

export const getFirstSlotForSelectedTour = ({
	pricing,
	selectedDate,
	tourId,
}) => {
	return pricing?.inventoryMapByTourDate?.[tourId]?.[selectedDate]?.[0] || {};
};

export const getUpdatedPaxDetails = (selectionMap, prevSelectionMap) => {
	const jsSelectionMap = selectionMap;
	const jsPrevSelectionMap = prevSelectionMap;
	if (!jsPrevSelectionMap) return {}; // on mount
	const [updatedPaxType, updatePaxCount] =
		Object.entries(jsSelectionMap).find(([paxType, updatePaxCount]) => {
			return updatePaxCount != jsPrevSelectionMap?.[paxType];
		}) || [];
	return { updatedPaxType, updatePaxCount };
};

export const getSelectedInventoryDiscount = ({ pricing, date, tourId }) => {
	const { inventoryMapByTourDate } = pricing;
	const inventoryList = inventoryMapByTourDate?.[tourId]?.[date];
	const selectedInventory =
		inventoryList?.find?.(inv => inv.tourId === tourId) ?? {};
	const { discount } = selectedInventory?.priceProfile?.persons?.[0] ?? {};
	return discount > 0 ? discount : null;
};

export const getTourPaxDescription = ({ pricing, selectionState, tourId }) => {
	const {
		selectedTourDate,
		selectedTourTime,
		tourSelectionMap,
		tourGroupSize,
	} = selectionState || {};

	if (!selectedTourDate || !selectedTourTime) return '';

	const inventory = getAvailableInventory(
		{
			date: selectedTourDate,
			time: selectedTourTime,
			tourId,
		},
		pricing,
	);
	const priceProfile = inventory?.priceProfile;

	if (!priceProfile || !tourSelectionMap) return '';

	const { priceProfileType, persons } = priceProfile;
	if (priceProfileType === PROFILE_TYPE.PER_PERSON) {
		return Object.entries(tourSelectionMap)
			.map(([paxType, paxNum]) => {
				const { displayName } =
					persons.find(person => person?.type === paxType) || {};
				const name =
					(Number(paxNum) > 1
						? strings.CP_PERSON_TYPES[paxType]?.plural
						: strings.CP_PERSON_TYPES[paxType]?.singular) ||
					displayName;

				if (!paxNum || !name) return '';

				return `${paxNum} ${name}`;
			})
			.filter(x => !!x)
			.join(', ');
	}

	return Number(tourGroupSize) > 0
		? strings.formatString(strings.PPD_GROUP_SIZE, tourGroupSize)
		: '';
};

export const handleCachedDateExpiry = (id, date) => {
	removeFromCache(id, LSCACHE_PARAM.DATE);
	notify.show(strings.EARLIER_DATE_UNAVAILABLE, 'error', 4000);
	trackEvent({
		eventName: 'Date Expiry Message Displayed',
		Date: date,
	});
};

export const getSortedTourSlotsProps = ({
	pricing,
	date,
	onSlotChange,
	filteredTime,
	showScheduleInfo,
	highlightedTourId,
	availableSeatsMap,
}) => {
	const { availabilities, tours } = pricing;
	const toursWithSlotsProps = tours.map(tour => {
		const tourId = tour?.id;
		const times = getDistinctTimes(availabilities, {
			date,
			tourId,
		});
		const timeSlots = times
			.map(time =>
				getTimeSlot(pricing, { date, time, tourId }, availableSeatsMap),
			)
			.filter(timeSlot => {
				const { priceTag } = timeSlot;
				return priceTag;
			});
		let scheduleInfo = '';
		if (times.length > 0) {
			const selectedTourId = tourId;
			const selectedDate = date;
			const selectedTime = times?.[0]; // for schedule info to get the end time
			scheduleInfo = getScheduleInfo(
				{ selectedDate, selectedTime, selectedTourId },
				pricing,
			);
		}

		return {
			tour,
			scheduleInfo,
			filteredTime,
			timeSlots,
			showTour: tours.length > 1,
			onSlotChange,
			showScheduleInfo,
			isHighlighted: tourId === highlightedTourId,
		};
	});

	return toursWithSlotsProps.sort((a, b) => {
		const getMinPriceForTourSlots = tourSlots =>
			tourSlots.timeSlots
				.map(timeSlot => timeSlot?.priceTag?.price)
				.reduce(
					(minPrice, curPrice) =>
						minPrice > curPrice ? curPrice : minPrice,
					10000000,
				);

		if (
			a.timeSlots
				.map(timeSlot => timeSlot?.time)
				.filter(time => !filteredTime || filteredTime === time)
				.length === 0
		) {
			return 1;
		} else if (
			b.timeSlots
				.map(timeSlot => timeSlot?.time)
				.filter(time => !filteredTime || filteredTime === time)
				.length === 0
		) {
			return -1;
		}

		return getMinPriceForTourSlots(a) - getMinPriceForTourSlots(b);
	});
};

export const isTourAvailableAtFilteredTime = tourDetails => {
	const { filteredTime, timeSlots } = tourDetails;
	if (filteredTime) {
		// Not showing flexi if start time not selected
		return (
			timeSlots.filter(timeSlot => timeSlot?.time === filteredTime)
				.length > 0
		);
	}
	return timeSlots.length > 0;
};

export const isTourGroupOpenDated = product =>
	product?.variants?.every(
		variant =>
			variant.openDated &&
			!isComboVariantFromProduct(product, variant.id),
	);

export const getVariantId = (pricing, tourId) => {
	return pricing.tourMap[String(tourId)][0].variantId;
};

export const getTourTimeFromInventory = ({
	pricing,
	tourId,
	selectedTourDate,
	selectedTourTime,
}) =>
	selectedTourTime === FLEXIBLE_START_TIME
		? pricing?.inventoryMapByTourDate?.[tourId]?.[selectedTourDate]?.[0]
				?.startTime
		: selectedTourTime;

export const getCheckoutMetadataRequestObject = ({ booking, pricing }) => {
	const {
		id,
		selectedTourId,
		selectedVariantId,
		selectedTime,
		selectedDate,
	} = booking;
	const comboSelections = booking?.comboSelections ?? {};
	const requestArray = [];

	if (isComboVariant(pricing, selectedVariantId)) {
		Object.keys(comboSelections).forEach(tourId => {
			const { selectedTourDate, selectedTourTime } =
				comboSelections?.[tourId] ?? {};
			requestArray.push({
				tourId: Number(tourId),
				date: selectedTourDate,
				time: getTourTimeFromInventory({
					pricing,
					tourId,
					selectedTourDate,
					selectedTourTime,
				}),
			});
		});
	} else {
		requestArray.push({
			tourId: Number(selectedTourId),
			date: selectedDate,
			time: getTourTimeFromInventory({
				pricing,
				tourId: selectedTourId,
				selectedTourDate: selectedDate,
				selectedTourTime: selectedTime,
			}),
		});
	}

	return { id, requestArray };
};

export const checkIfGrandPrixProduct = id =>
	GRAND_PRIX.ALL_TGIDS.includes(String(id));

export const checkIfBahrainGrandPrixProduct = id =>
	String(id) === GRAND_PRIX.BAHRAIN_GP.TGID;

export const checkIfSaudiGrandPrixProduct = id =>
	String(id) === GRAND_PRIX.SAUDI_GP.TGID;

export const checkIfArabianGrandPrixProduct = id =>
	checkIfBahrainGrandPrixProduct(id) || checkIfSaudiGrandPrixProduct(id);
