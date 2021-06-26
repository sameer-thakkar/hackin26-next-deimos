import Router from 'next/router';
import { List, Map } from 'immutable';
import { renderError } from 'Server/errors';
import { getProduct } from 'Utils/stateUtils';
import {
	getProductMetaDescription,
	getProductPageTitle,
	getURLSlugForEntity,
	hasComboVariantsInPricing,
} from 'Utils/productUtils';
import {
	format,
	formatDurationToHoursMinutes,
	formatTime,
	getCancellationDayAndTime,
	localDateToJsDate,
} from 'Utils/dateUtils';
import { redirectTo } from 'Utils/redirectUtils';
import {
	ACTIVE_LANGUAGE_CODES,
	ANALYTICS_FLOW_TYPE,
	BOOKING_FLOW_STAGE,
	BOOKING_FLOW_SUBSTAGE,
	BOOKING_FLOW_TYPE,
	CITIES_EXCLUDED_FROM_VIEWING_TICKETS,
	CONFIRMATION_24_TO_48_TGIDS,
	CURRENCY_CODES,
	DESCRIPTORS,
	FAQS_CONFIRMATION_TYPE,
	FIELD_LEVEL,
	FIELD_NAME,
	FLEXIBLE_START_TIME,
	HIDDEN_TGIDS_TICKETS_CHILDREN,
	INVENTORY_START_TYPE,
	INVENTORY_STRUCTURE,
	INVENTORY_TYPE,
	NON_BOOKING_FLOW_REGEX,
	PAGE_TYPE,
	POST_CHECKOUT_STAGES,
	PRODUCT_TAG_TYPE,
	PROFILE_TYPE,
	QUERY_PARAM_WHITELIST,
	SECONDS_IN_HOURS,
	SHOW_TGIDS_TICKETS_CHILDREN,
} from 'Constants/constants';
import fetch from 'Utils/fetchWrapper';
import {
	getAvailableDates,
	getInventoryWithMinPrice,
	getListingPriceFromPriceProfile,
	getMinMaxPax,
} from 'Utils/pricingUtils';
import { fromEntries, takeOutKeys } from 'Utils/gen';
import PlatformUtils from 'Utils/platformUtils';
import {
	doesCurrentRouteIncludeString,
	getApiBaseUrl,
	getCouponCodeFromUrl,
	getQueryFromURLByName,
	getStringifiedQueryFromObject,
	isNumericProductId,
} from 'Utils/urlUtils';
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
	isDiscountedFutures,
	instantCheckout,
}) => {
	const langPrefix = lang && lang !== 'en' ? '/[lang]' : '';
	const isPostCheckoutStage = POST_CHECKOUT_STAGES.includes(stage);
	const routeWithId = !isPostCheckoutStage ? `/book/[id]` : '';
	const flowStage = isPostCheckoutStage
		? '/confirmation'
		: isDiscountedFutures &&
		  !(stage && stage === BOOKING_FLOW_STAGE.CHECKOUT)
		? ''
		: '/[...slug]';
	const keySuffix = isPostCheckoutStage ? '/[piid]' : '';
	const queryString = getStringifiedQueryFromObject(
		{
			...getSelectionStateQuery({
				date,
				time,
				tourId,
				variantId,
				pax,
				isDiscountedFutures,
				instantCheckout,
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
	isDiscountedFutures,
	instantCheckout,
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
				isDiscountedFutures,
				instantCheckout,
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
	isDiscountedFutures,
	instantCheckout,
}) => {
	const nextRoute = getBookingFlowRoute({
		lang,
		stage,
		subStage,
		date,
		time,
		tourId,
		pax,
		trackConversion,
		source,
		isDiscountedFutures,
		instantCheckout,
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
		isDiscountedFutures,
		instantCheckout,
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
		hideFooterOnMobileBookingFlow({ location }));

export const isConfirmationPage = ({ location }) =>
	location.pathname.includes('confirmation');

export const checkForRedirect = ({ params, location }) => {
	const { id, lang } = params;
	const langPrefix = lang ? `/${lang}` : '';
	const redirectPathname = `${langPrefix}/book/${id}`;
	const stage = getCurrentBookingStage(location);
	if (doesStageHaveASecureLink(stage)) {
		return null;
	}
	if (!isNumericProductId(id)) {
		return Promise.reject(renderError(null, `Product-${id} is not valid`));
	}
	return fetch(`${getApiBaseUrl()}/api/v2/tour-group/basic-info/get/id/${id}`)
		.then(() => {
			if (location.pathname !== redirectPathname) {
				const { query } = location;
				const redirectQuery = getStringifiedQueryFromObject({
					...query,
				});
				return Promise.reject(
					redirectTo(
						null,
						redirectQuery
							? `${redirectPathname}?${redirectQuery}`
							: redirectPathname,
					),
				);
			}
			return Promise.resolve();
		})
		.catch(err => {
			if (err && err.status === 404)
				return Promise.reject(
					renderError(null, `Product-${id} is not found`),
				);
			return Promise.reject(err);
		});
};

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
	const inventoryList = inventoryMap.get(selectedDate).get(tourId);
	const inventory = getInventoryWithMinPrice(inventoryList);
	return getListingPriceFromPriceProfile(inventory.get('finalPriceProfile'));
};

export const getNextDatesAvailable = (id, pricing, selectedDate) => {
	const { sortedInventoryDates, inventoryMap } = pricing;
	let nextDatesAvailable = new List();
	sortedInventoryDates.forEach(date => {
		if (date > selectedDate && inventoryMap.hasIn([date, id])) {
			const isAvailable = inventoryMap.getIn([date, id]).size > 0;
			nextDatesAvailable = isAvailable
				? nextDatesAvailable.push(date)
				: nextDatesAvailable;
		}
	});
	return nextDatesAvailable;
};

export const getFirstAvailableTimeAcrossTours = (
	pricing,
	selectedDate,
	selectedTime,
) => {
	if (selectedTime === FLEXIBLE_START_TIME) {
		return pricing
			.getIn(['inventoryMapByDateTime', selectedDate])
			.valueSeq()
			.flatten(true)
			.groupBy(inv => inv.get('startTime'))
			.keySeq()
			.get(0);
	}
	return selectedTime;
};

export const getFirstAvailableTimeInTour = (
	pricing,
	selectedDate,
	selectedTourId,
	selectedTime,
) => {
	if (
		selectedTime === FLEXIBLE_START_TIME &&
		pricing.hasIn([
			'inventoryMap',
			selectedDate,
			selectedTourId,
			0,
			'startTime',
		])
	) {
		return pricing.getIn([
			'inventoryMap',
			selectedDate,
			selectedTourId,
			0,
			'startTime',
		]);
	}
	return selectedTime;
};

export const getFirstAvailableTimeInTourDate = (
	pricing,
	tourId,
	selectedDate,
	selectedTime,
) =>
	selectedTime === FLEXIBLE_START_TIME
		? pricing
				.getIn(['inventoryMapByTourDate', tourId])
				?.get(selectedDate)
				?.groupBy(inv => inv.get('startTime'))
				.keySeq()
				.get(0)
		: selectedTime;

export const getDiscountedFuturesTours = tourMap =>
	tourMap.filter(item => {
		const tags = item?.get('0')?.get('tags');
		return tags?.includes(PRODUCT_TAG_TYPE.DISCOUNTED_FUTURES);
	});

export const getTourList = (pricing, selectedDate) => {
	const { inventoryMap, tourMap } = pricing;
	const allKeys = tourMap ? takeOutKeys(tourMap) : [];
	let availableKeys;
	let unavailableKeys;
	if (selectedDate) {
		const datedInventory = inventoryMap.get(selectedDate);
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
		if (nextDatesAvailable.size > 0) {
			nextAvailable = nextDatesAvailable.first();
			nextAvailableJsDate = nextAvailable;
			const dateTime = localDateToJsDate(nextAvailable);
			nextAvailable = format(dateTime, 'ddd, mmm dd');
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
			startTime: formatTime(startTime, 'h:MM TT'),
			endTime: formatTime(endTime, 'h:MM TT'),
			duration: formatDurationToHoursMinutes(duration),
		};
	}
	return {
		startTime: null,
		endTime: null,
		duration: null,
	};
};

export const isFlexiProduct = pricing => {
	const tours = pricing.get('tours');
	return tours?.some(
		tour =>
			tour.get('inventoryType') ===
				INVENTORY_TYPE.FLEXIBLE_START_FIXED_DURATION ||
			tour.get('inventoryType') ===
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

export const getInventoryType = tour => tour.get('inventoryType');

export const isFlexiStart = tour => {
	const inventoryType = tour.get('inventoryType');
	return inventoryType.startsWith(INVENTORY_START_TYPE.FLEXIBLE_START);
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

export const isFlexiTourInfo = tourMap => {
	let isFlexiHomo = false;
	let isFlexiHetero = false;
	let numberOfFlexiItems = 0;
	let numberOfNonFlexiItems = 0;
	tourMap.forEach(tour => {
		const tags = tour.getIn([0, 'tags']);
		const isDiscountedFutureProduct = tags?.includes(
			PRODUCT_TAG_TYPE.DISCOUNTED_FUTURES,
		);
		const inventoryType = tour.getIn([0, 'inventoryType']);
		if (
			(inventoryType === INVENTORY_TYPE.FLEXIBLE_START_FIXED_DURATION &&
				!isDiscountedFutureProduct) ||
			(inventoryType ===
				INVENTORY_TYPE.FLEXIBLE_START_FLEXIBLE_DURATION &&
				!isDiscountedFutureProduct)
		) {
			numberOfFlexiItems++;
		} else {
			numberOfNonFlexiItems++;
		}
	});
	if (numberOfFlexiItems > 0 && numberOfNonFlexiItems === 0) {
		isFlexiHomo = true;
	} else if (numberOfFlexiItems > 0 && numberOfNonFlexiItems > 0) {
		isFlexiHetero = true;
	}
	return {
		isFlexiHomo,
		isFlexiHetero,
	};
};

export const getFlexiTours = tourMap =>
	tourMap.filter(item => {
		const inventoryType = item.getIn([0, 'inventoryType']);
		return (
			inventoryType === INVENTORY_TYPE.FLEXIBLE_START_FIXED_DURATION ||
			inventoryType === INVENTORY_TYPE.FLEXIBLE_START_FLEXIBLE_DURATION
		);
	});

export const isFlexiTour = (tourMap, tourId) => {
	const inventoryType = tourMap
		?.get(String(tourId))
		?.getIn([0, 'inventoryType']);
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

export const getFlowType = pricing => {
	if (pricing) {
		if (hasSeatmapEmbeddedUrl(pricing)) {
			return BOOKING_FLOW_TYPE.SEATMAP;
		} else if (hasSeatingChart(pricing)) {
			return BOOKING_FLOW_TYPE.SVG;
		}
	}
	return BOOKING_FLOW_TYPE.NORMAL;
};

export const getAnalyticsFlowType = pricing => {
	const { inventoryStructure } = pricing;
	if (hasComboVariantsInPricing(pricing)) return ANALYTICS_FLOW_TYPE.COMBO;

	const flowType = getFlowType(pricing);
	switch (flowType) {
		case BOOKING_FLOW_TYPE.SEATMAP:
			return ANALYTICS_FLOW_TYPE.HIFI_SEATMAP;
		case BOOKING_FLOW_TYPE.SVG:
			return ANALYTICS_FLOW_TYPE.LOFI_SEATMAP;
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
		productId: id,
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

export const getDesktopFlowStage = (flowType, validSelectionInfo, booking) => {
	const { date, time, tourId } = validSelectionInfo;
	const { selectedDate } = booking;
	let flowStage;
	if (date && time && tourId && flowType !== BOOKING_FLOW_TYPE.SEATMAP) {
		flowStage = BOOKING_FLOW_STAGE.CHECKOUT;
	} else {
		flowStage = BOOKING_FLOW_STAGE.SELECT;
		if (flowType) {
			flowStage = `${flowType}-${flowStage}`;
		}
	}

	if (date || selectedDate) {
		flowStage = skipDateSelection(flowStage);
	}
	return flowStage;
};

export const getMobileFlowStage = (flowType, validSelectionInfo, booking) => {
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
		)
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
	return flowStage;
};

export const getRoutingInfo = (
	id,
	pricing,
	booking,
	validSelectionInfo = {},
) => {
	const {
		selectedVariantId,
		selectedDate,
		selectedTime,
		selectedTourId,
	} = booking;
	const flowType = getFlowType(pricing);
	let flowStage;
	if (PlatformUtils.isDesktop()) {
		flowStage = getDesktopFlowStage(flowType, validSelectionInfo, booking);
	} else {
		flowStage = getMobileFlowStage(flowType, validSelectionInfo, booking);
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
) => {
	const { lang } = selectionInfo;
	const { route, pathname, query } = getRoutingInfo(id, pricing, booking, {
		lang,
	});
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
		redirectTo(res, newLocation);
	}
	Router.push(newRoute, newLocation);
};

export const getCorrectRouteToBookingFlow = (
	id,
	pricing,
	booking,
	selectionInfoFromUrl,
) => {
	const {
		variantId,
		date,
		time,
		tourId,
		pax,
		location,
	} = selectionInfoFromUrl;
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

export const hasValidCurrencyCode = (currencyFromUrl, currentCurrencyCode) =>
	currencyFromUrl &&
	CURRENCY_CODES.includes(currencyFromUrl) &&
	currentCurrencyCode !== currencyFromUrl;

export const hasValidLanguageCode = (languageFromUrl, currentLanguageCode) =>
	languageFromUrl &&
	ACTIVE_LANGUAGE_CODES.includes(languageFromUrl) &&
	currentLanguageCode !== languageFromUrl;

export const hasValidSourcePiid = piid => !!piid;

export const hasValidCouponCode = couponCode => !!couponCode;

export const hasValidVariant = (pricing, variantId) =>
	pricing?.get('variantIds')?.includes(Number(variantId));

export const checkVariantIdValidity = (product, variantId) =>
	product
		?.get('variants')
		?.some(variant => variant.get('id') === Number(variantId)) || null;

export const hasValidDate = (pricing, dateFromUrl) => {
	const availableDates = getAvailableDates(pricing);
	return availableDates?.has(dateFromUrl);
};

export const hasValidTourDate = (pricing, dateFromUrl, tourId) => {
	const { inventoryMapByTourDate } = pricing;
	const availableDates = inventoryMapByTourDate
		.get(Number(tourId))
		?.keySeq()
		?.toArray();
	return availableDates?.includes(dateFromUrl);
};

export const hasValidTime = (pricing, dateFromUrl, timeFromUrl) => {
	const inventoryMapByDateTime = pricing.get('inventoryMapByDateTime');
	return (
		inventoryMapByDateTime.hasIn([dateFromUrl, timeFromUrl]) ||
		(isFlexiProduct(pricing) && timeFromUrl === FLEXIBLE_START_TIME)
	);
};

export const hasValidTourTime = (pricing, dateFromUrl, timeFromUrl, tourId) => {
	const { inventoryMapByTourDate } = pricing;
	return (
		inventoryMapByTourDate
			.get(Number(tourId))
			?.get(dateFromUrl)
			?.some(inv => inv.get('startTime') === timeFromUrl) ||
		(isFlexiProduct(pricing) && timeFromUrl === FLEXIBLE_START_TIME)
	);
};

export const hasValidTourUnderTime = (
	pricing,
	dateFromUrl,
	timeFromUrl,
	tourFromUrl,
) => {
	const tourId = Number(tourFromUrl);
	const inventoryMapByDateTime = pricing.get('inventoryMapByDateTime');
	if (
		hasValidTime(pricing, dateFromUrl, timeFromUrl) &&
		inventoryMapByDateTime.hasIn([dateFromUrl, timeFromUrl])
	) {
		return inventoryMapByDateTime
			.getIn([dateFromUrl, timeFromUrl])
			.some(tours => {
				const { tourId: invTourId } = tours;
				return tourId === invTourId;
			});
	}
	return false;
};

export const hasValidTour = (pricing, dateFromUrl, tourFromUrl) => {
	const tourId = Number(tourFromUrl);
	const tourList = getTourList(pricing, dateFromUrl, false, true);
	return !!tourList.find(
		({ id: validTourId, isAvailable }) =>
			tourId === Number(validTourId) && isAvailable,
	);
};

export const hasValidTimeUnderTour = (
	pricing,
	dateFromUrl,
	tourFromUrl,
	timeFromUrl,
) => {
	if (hasValidTour(pricing, dateFromUrl, tourFromUrl)) {
		const inventoryMap = pricing.get('inventoryMap');
		if (inventoryMap.hasIn([dateFromUrl, tourFromUrl])) {
			return (
				inventoryMap.getIn([dateFromUrl, tourFromUrl]).some(tour => {
					const startTime = tour.get('startTime');
					return startTime === timeFromUrl;
				}) ||
				(isFlexiProduct(pricing) && timeFromUrl === FLEXIBLE_START_TIME)
			);
		}
	}
	return false;
};

export const hasValidPax = people =>
	people &&
	((people.selectionMap && people.selectionMap.size) || people.groupSize);

export const getValidPax = (
	pricing,
	cookies,
	dateFromUrl,
	timeFromUrl,
	tourFromUrl,
	paxFromUrl,
) => {
	if (!paxFromUrl || !Object.entries(paxFromUrl).length) {
		return null;
	}
	if (
		hasValidTourUnderTime(pricing, dateFromUrl, timeFromUrl, tourFromUrl) &&
		hasValidTimeUnderTour(pricing, dateFromUrl, tourFromUrl, timeFromUrl)
	) {
		const inventoryMapByDateTime = pricing.get('inventoryMapByDateTime');
		const tourId = Number(tourFromUrl);
		const inventorySlot = inventoryMapByDateTime
			.getIn([dateFromUrl, timeFromUrl])
			.find(tours => {
				const { tourId: invTourId } = tours;
				return tourId === invTourId;
			});
		if (inventorySlot) {
			const {
				finalPriceProfile: { type: profileType, groups, persons },
			} = inventorySlot;
			const { maxPax, minPax } = getMinMaxPax(
				inventorySlot,
				pricing,
				cookies,
			);
			if (profileType === PROFILE_TYPE.PER_PERSON) {
				const personTypes = persons.map(person => person.get('type'));
				const selections = fromEntries(
					Object.entries(paxFromUrl)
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
				if (
					totalPaxSelections &&
					totalPaxSelections >= minPax &&
					totalPaxSelections <= maxPax
				) {
					return {
						groupSize: 0,
						selectionMap: new Map(selections),
					};
				}
			} else if (profileType === PROFILE_TYPE.PER_GROUP) {
				const groupSizes = groups.map(group => group.get('people'));
				const groupSizeSelection = Number(paxFromUrl.groupSize);
				if (
					groupSizeSelection &&
					groupSizes.includes(groupSizeSelection) &&
					groupSizeSelection >= minPax &&
					groupSizeSelection <= maxPax
				) {
					return {
						groupSize: groupSizeSelection,
						selectionMap: new Map(),
					};
				}
			}
		}
	}
	return null;
};

export const getValidTourPax = (
	pricing,
	variantFromUrl,
	tourId,
	dateFromUrl,
	timeFromUrl,
	paxFromUrl,
) => {
	if (
		!paxFromUrl ||
		!Object.entries(paxFromUrl).length ||
		!hasValidTourTime(pricing, dateFromUrl, timeFromUrl, tourId)
	) {
		return null;
	}
	const inventoryMapByTourDate = pricing.get('inventoryMapByTourDate');
	const inventorySlot = inventoryMapByTourDate
		?.getIn([tourId, dateFromUrl])
		?.find(inv => inv.get('startTime') === timeFromUrl);

	if (!inventorySlot) return null;
	const {
		finalPriceProfile: { type: profileType, groups, persons },
	} = inventorySlot;
	const { maxPax, minPax } = getMinMaxPax(inventorySlot, pricing);
	if (profileType === PROFILE_TYPE.PER_PERSON) {
		const personTypes = persons.map(person => person.get('type'));
		const selections = fromEntries(
			Object.entries(paxFromUrl)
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
		if (
			totalPaxSelections &&
			totalPaxSelections >= minPax &&
			totalPaxSelections <= maxPax
		) {
			return {
				groupSize: 0,
				selectionMap: new Map(selections),
			};
		}
	} else if (profileType === PROFILE_TYPE.PER_GROUP) {
		const groupSizes = groups.map(group => group.get('people'));
		const groupSizeSelection = Number(paxFromUrl.groupSize);
		if (
			groupSizeSelection &&
			groupSizes.includes(groupSizeSelection) &&
			groupSizeSelection >= minPax &&
			groupSizeSelection <= maxPax
		) {
			return {
				groupSize: groupSizeSelection,
				selectionMap: new Map(),
			};
		}
	}
	return null;
};

export const hasValidPricingInLimitedInventoryData = pricing => {
	const availableDatesinStore = getAvailableDates(pricing);
	return availableDatesinStore?.size > 0;
};

export const getBookButtonText = () => strings.CPCB_CONFIRM_N_PAY;

export const getExperiencePolicyInfo = (
	pricing,
	booking,
	product,
	onCheckoutPage = false,
) => {
	const { selectedDate, selectedTime } = booking;
	if (!selectedDate) {
		return { isStrictBookingPolicy: null, amendableUntil: null };
	}
	let availableTourIds;
	if (
		selectedDate &&
		selectedTime &&
		pricing.hasIn(['inventoryMapByDateTime', selectedDate, selectedTime])
	) {
		availableTourIds = pricing
			.getIn(['inventoryMapByDateTime', selectedDate, selectedTime])
			.map(e => e.get('tourId'))
			.valueSeq()
			.toArray();
	} else {
		availableTourIds = pricing
			.getIn(['inventoryMap', selectedDate])
			.keySeq()
			.toArray();
	}

	const cancellationPolicy = product.get('cancellationPolicy');

	const isEveryTidCancellable = availableTourIds.every(
		tid => cancellationPolicy.getIn([`${tid}`, 'cancellable']) === true,
	);
	const isEveryTidNonCancellable = availableTourIds.every(
		tid => cancellationPolicy.getIn([`${tid}`, 'cancellable']) === false,
	);
	if (isEveryTidCancellable) {
		const amendableUntilInM = Math.min(
			...availableTourIds.map(tid =>
				cancellationPolicy.getIn([`${tid}`, 'cancellableUpTo']),
			),
		);
		const amendableUntil = amendableUntilInM / 60;

		let amendableUntilDetailed;
		if (onCheckoutPage) {
			amendableUntilDetailed = getCancellationDayAndTime({
				selectedDate,
				selectedTime,
				durationInHours: amendableUntil,
			});
		}

		return {
			isStrictBookingPolicy: false,
			amendableUntil: amendableUntilDetailed
				? amendableUntilDetailed
				: amendableUntil,
		};
	}
	if (isEveryTidNonCancellable) {
		return { isStrictBookingPolicy: true, amendableUntil: null };
	}
	// some tids are both cancellable and non cancellable
	return { isStrictBookingPolicy: null, amendableUntil: null };
};

export const isFlexiFlexi = pricing => {
	return pricing
		.get('tours')
		.every(
			tour =>
				tour.get('inventoryType') ===
				INVENTORY_TYPE.FLEXIBLE_START_FLEXIBLE_DURATION,
		);
};

export const getOperationalHours = (pricing, booking) => {
	if (!isFlexiFlexi(pricing)) {
		return null;
	}
	const { selectedDate } = booking;
	if (selectedDate) {
		const { startTime, endTime } = pricing
			.getIn(['inventoryMapByDateTime', selectedDate])
			.first()
			.first();
		return { startTime, endTime };
	}
	return null;
};

export const getExperienceDurationInHrs = (tourId, pricing) => {
	if (!tourId) return null;
	const tour = pricing.getIn(['tourMap', String(tourId), 0]);
	const inventoryType = getInventoryType(tour);
	if (
		inventoryType === INVENTORY_TYPE.FIXED_START_FLEXIBLE_DURATION ||
		inventoryType === INVENTORY_TYPE.FLEXIBLE_START_FLEXIBLE_DURATION
	) {
		return null;
	}
	const duration = tour.get('duration');
	return duration / SECONDS_IN_HOURS;
};

export const isInfoRequiredForAllPax = booking => {
	const userFields = booking?.get('userFields')?.get(0);
	return userFields?.some(
		field =>
			field.get('name') === FIELD_NAME.NAME &&
			field.get('level') === FIELD_LEVEL.ALL_CUSTOMER,
	);
};

export const getMinAgeForTickets = (id, finalProfilePersons) => {
	if (HIDDEN_TGIDS_TICKETS_CHILDREN.includes(id)) return null;

	if (Object.keys(SHOW_TGIDS_TICKETS_CHILDREN).includes(id))
		return { minAge: SHOW_TGIDS_TICKETS_CHILDREN[id] };

	const isInfantTypeAvailable = finalProfilePersons.find(
		person => person.get('type') === 'INFANT',
	);

	if (isInfantTypeAvailable)
		return { minAge: isInfantTypeAvailable.get('ageFrom') };

	const isChildTypeAvailable = finalProfilePersons.find(
		person => person.get('type') === 'CHILD',
	);

	if (isChildTypeAvailable) {
		const price = isChildTypeAvailable.get('price');
		return price === 0
			? {
					minAge: isChildTypeAvailable.get('ageTo'),
					isTicketRequiredForMinAge: true,
			  }
			: { minAge: isChildTypeAvailable.get('ageFrom') };
	}

	return null;
};

export const isMultiTourVariant = (pricing, variantId) =>
	pricing
		?.get('variants')
		?.find(variant => variant.get('id') === Number(variantId))
		?.get('tours')?.size > 1;

export const isComboVariant = (pricing, variantId) =>
	isMultiTourVariant(pricing, variantId);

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

export const getConfirmationType = (id, product) => {
	const { INSTANT, NON_INSTANT, HOURS_24_TO_48 } = FAQS_CONFIRMATION_TYPE;

	if (CONFIRMATION_24_TO_48_TGIDS.includes(id)) {
		return HOURS_24_TO_48;
	}
	return product.getIn(['descriptors', 0, 'code']) ===
		DESCRIPTORS.INSTANT_CONFIRMATION
		? INSTANT
		: NON_INSTANT;
};
