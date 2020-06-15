import { browserHistory } from 'react-router';
import StateUtils from './stateUtils';
import ProductUtils from './productUtils';
import DateUtils from './dateUtils';
import { renderError } from 'Server/errors';
import { redirectTo } from 'Utils/redirectUtils';
import {
	ACTIVE_LANGUAGE_CODES,
	BOOKING_FLOW_STAGE,
	BOOKING_FLOW_SUBSTAGE,
	BOOKING_FLOW_TYPE,
	CITIES_EXCLUDED_FROM_VIEWING_TICKETS,
	CURRENCY_CODES,
	FLEXIBLE_START_TIME,
	INVENTORY_STRUCTURE,
	INVENTORY_TYPE,
	PAGE_TYPES,
	POST_CHECKOUT_STAGES,
	PROFILE_TYPE,
	NON_BOOKING_FLOW_REGEX,
} from 'Constants/constants';
import fetch from './fetchWrapper';
import PricingUtils from './pricingUtils';
import { List, Map } from 'immutable';
import Gen from './gen';
import PlatformUtils from './platformUtils';
import { isWhitelabel, showCashbackInfoSection } from './hostUtils';
import {
	doesCurrentRouteIncludeString,
	getApiBaseUrl,
	getCouponCodeFromUrl,
	getStringifiedQueryFromObject,
	isNumericProductId,
} from 'Utils/urlUtils';

export const getSelectionStateQuery = ({
	date,
	time,
	variantId,
	pax,
	couponCode,
}) => ({
	...(date && { date }),
	...(time && { time }),
	...(variantId && { variantId }),
	...pax,
	...(couponCode && { couponCode }),
});

export const getBookingFlowUrl = ({
	productId,
	lang,
	stage,
	subStage,
	key,
	date,
	time,
	variantId,
	pax,
	trackConversion,
	source,
}) => {
	const langPrefix = lang ? `/${lang}` : '';
	const routeWithId = POST_CHECKOUT_STAGES.includes(stage)
		? ''
		: `/book/${productId}`;
	const flowSubStage = subStage ? `/${subStage}` : '';
	const flowStage = stage ? `/${stage}${flowSubStage}` : '';
	const keySuffix = key ? `/${key}` : '';
	const baseUrl = `${langPrefix}${routeWithId}${flowStage}${keySuffix}`;
	const platformQuery = source ? `&source=${source}` : '';
	const query = getStringifiedQueryFromObject(
		{
			...getSelectionStateQuery({ date, time, variantId, pax }),
			...(trackConversion &&
				stage === BOOKING_FLOW_STAGE.CONFIRMATION && {
					trackConversion,
				}),
		},
		{ sort: false },
	);
	return query ? `${baseUrl}?${query}${platformQuery}` : baseUrl;
};

export const isBookingStageValid = stage =>
	stage && Object.values(BOOKING_FLOW_STAGE).includes(stage);

export const doesStageHaveASecureLink = stage =>
	POST_CHECKOUT_STAGES.includes(stage);

export const isCityExcludedFromViewingTickets = currentCityCode =>
	CITIES_EXCLUDED_FROM_VIEWING_TICKETS.includes(currentCityCode);

export const isFirstVisitToSecureLink = ({ itineraryDetails, stage }) =>
	doesStageHaveASecureLink(stage) && !itineraryDetails;

export const getCurrentBookingStage = location => {
	const pathArray = location.pathname.split('/');
	const stage = doesStageHaveASecureLink(pathArray[pathArray.length - 2])
		? pathArray[pathArray.length - 2]
		: pathArray[pathArray.length - 1];
	return isBookingStageValid(stage) ? stage : '';
};

export const isBookingFlowPage = ({ currentPage, location }) =>
	currentPage === PAGE_TYPES.BOOKING || getCurrentBookingStage(location);

export const isNonBookingFlowPage = location =>
	NON_BOOKING_FLOW_REGEX.test(location.asPath);

export const hideFooterOnMobileBookingFlow = ({ location, host }) =>
	getCurrentBookingStage(location) !== BOOKING_FLOW_STAGE.CONFIRMATION ||
	isWhitelabel({ host });

export const hideMobileStickyFooter = ({ currentPage, location, host }) =>
	currentPage === PAGE_TYPES.PRODUCT ||
	(isBookingFlowPage({ currentPage, location }) &&
		hideFooterOnMobileBookingFlow({ location, host })) ||
	doesCurrentRouteIncludeString('buy-gift-credits', location);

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
	ProductUtils.getProductPageTitle(
		StateUtils.getProduct(store.getState(), params.id),
	);
};

export const getCanonicalUrl = ({ store, params }) => {
	ProductUtils.getCanonicalURL({
		product: StateUtils.getProduct(store.getState(), params.id),
		paramLang: params.lang,
	});
};

export const getMetaDescription = ({ store, params }) => {
	ProductUtils.getProductMetaDescription(
		StateUtils.getProduct(store.getState(), params.id),
	);
};

export const getMinPriceOfTourId = (tourId, pricing, selectedDate) => {
	if (!tourId) return Number.MAX_SAFE_INTEGER;
	const { inventoryMap } = pricing;
	const inventoryList = inventoryMap.get(selectedDate).get(tourId);
	const inventory = PricingUtils.getInventoryWithMinPrice(inventoryList);
	return PricingUtils.getListingPriceFromPriceProfile(
		inventory.get('finalPriceProfile'),
	);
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

export const getFirstAvailableTimeAcrossVariants = (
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

export const getFirstAvailableTimeInVariant = (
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

export const getVariantList = (pricing, selectedDate) => {
	const { inventoryMap, tourMap } = pricing;
	const allKeys = tourMap ? Gen.takeOutKeys(tourMap) : [];
	let availableKeys;
	let unavailableKeys;
	if (selectedDate) {
		const datedInventory = inventoryMap.get(selectedDate);
		availableKeys = datedInventory
			? Gen.takeOutKeys(datedInventory)
			: allKeys;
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
	const variantObjectList = [];
	availableKeys.forEach(item => {
		variantObjectList.push({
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
			const dateTime = DateUtils.localDateToJsDate(nextAvailable);
			nextAvailable = DateUtils.format(dateTime, 'ddd, mmm dd');
		}
		variantObjectList.push({
			id: item,
			isAvailable: false,
			nextAvailable,
			nextAvailableJsDate,
		});
	});
	return variantObjectList;
};

/**
 * @param tour
 * @param inventory
 * @returns formatted startTime, endTime, duration
 */
export const getSchedule = (tour, inventory) => {
	const { startTime, endTime } = inventory;
	const { duration } = tour;
	return {
		startTime: DateUtils.formatTime(startTime, 'h:MM TT'),
		endTime: DateUtils.formatTime(endTime, 'h:MM TT'),
		duration: DateUtils.formatDurationToHoursMinutes(duration),
	};
};

export const isFlexiProduct = ({ tours }) =>
	!!tours.find(
		({ inventoryType }) =>
			inventoryType === INVENTORY_TYPE.FLEXIBLE_START_FIXED_DURATION ||
			inventoryType === INVENTORY_TYPE.FLEXIBLE_START_FLEXIBLE_DURATION,
	);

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

export const isFlexiStart = ({ inventoryType }) =>
	inventoryType.startsWith('FLEXIBLE_START');

export const isSingleDateProduct = inventoryStructure =>
	inventoryStructure.startsWith('SD');

export const isSingleTimeProduct = inventoryStructure =>
	inventoryStructure.includes('ST');

export const isSingleVariantProduct = inventoryStructure =>
	inventoryStructure.includes('SV');

export const isMultiVariantProduct = inventoryStructure =>
	inventoryStructure.includes('MV');

export const isUnavailableProduct = inventoryStructure =>
	inventoryStructure === INVENTORY_STRUCTURE.UNAVAILABLE;

export const isSingleTimeMultiVariantProduct = inventoryStructure =>
	isSingleTimeProduct(inventoryStructure) &&
	isMultiVariantProduct(inventoryStructure);

export const isFlexiTourInfo = tourMap => {
	let isFlexiHomo = false;
	let isFlexiHetero = false;
	let numberOfFlexiItems = 0;
	let numberOfNonFlexiItems = 0;
	tourMap.forEach(tour => {
		const inventoryType = tour.getIn([0, 'inventoryType']);
		if (
			inventoryType === INVENTORY_TYPE.FLEXIBLE_START_FIXED_DURATION ||
			inventoryType === INVENTORY_TYPE.FLEXIBLE_START_FLEXIBLE_DURATION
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
	if (hasSeatmapEmbeddedUrl(pricing)) {
		return BOOKING_FLOW_TYPE.SEATMAP;
	} else if (hasSeatingChart(pricing)) {
		return BOOKING_FLOW_TYPE.SVG;
	}
	return BOOKING_FLOW_TYPE.NORMAL;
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
	const initUrl = getBookingFlowUrl({
		productId: id,
		lang: lang === 'en' ? '' : lang,
		stage: pricing ? getInitialBookingStage(pricing) : null,
	});
	browserHistory.replace(initUrl);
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
	const { date, time, variantId } = validSelectionInfo;
	const { selectedDate } = booking;
	let flowStage;
	if (date && time && variantId && flowType !== BOOKING_FLOW_TYPE.SEATMAP) {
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
	const { date, time, variantId, pax } = validSelectionInfo;
	const { selectedDate, selectedTime } = booking;
	let flowStage;
	if (date && time && variantId && pax) {
		flowStage = BOOKING_FLOW_STAGE.CHECKOUT;
	} else {
		flowStage = BOOKING_FLOW_STAGE.SELECT;
	}
	if (flowType) {
		flowStage = `${flowType}-${flowStage}`;
	}
	if (
		(date || selectedDate) &&
		(flowType === BOOKING_FLOW_TYPE.SVG || time || selectedTime)
	) {
		flowStage = skipDateSelection(flowStage);
	}
	if (date && variantId && !pax && flowType !== BOOKING_FLOW_TYPE.SEATMAP) {
		const subStage = time
			? BOOKING_FLOW_SUBSTAGE.PAX
			: BOOKING_FLOW_SUBSTAGE.TIME;
		flowStage = `${flowStage}/${subStage}`;
	}
	return flowStage;
};

export const getRoutingUrl = (
	id,
	pricing,
	booking,
	validSelectionInfo = {},
) => {
	const { selectedDate, selectedTime, selectedTourId } = booking;
	const flowType = getFlowType(pricing);
	let flowStage;
	if (PlatformUtils.isDesktop()) {
		flowStage = getDesktopFlowStage(flowType, validSelectionInfo, booking);
	} else {
		flowStage = getMobileFlowStage(flowType, validSelectionInfo, booking);
	}
	const { lang, date, time, variantId } = validSelectionInfo;
	const langPrefix = lang ? `/${lang}` : '';
	return {
		pathname: `${langPrefix}/book/${id}/${flowStage}`,
		query: {
			date: date || selectedDate,
			time: time || selectedTime,
			variantId: variantId || selectedTourId,
		},
	};
};

const getQueryStringFromObject = (queryObj = {}) => {
	return Object.keys(queryObj)
		.map(key => key + '=' + queryObj[key])
		.join('&');
};

export const routeToBookingFlow = (id, pricing, booking) => {
	const { pathname, query } = getRoutingUrl(id, pricing, booking, {});
	const newQuery = Gen.fromEntries(
		Object.entries(query).filter(([_key, value]) => !!value),
	);
	const queryString = getQueryStringFromObject(newQuery);
	const { protocol, hostname } = window.location;
	window.location = `${protocol}//${hostname}${pathname}?${queryString}`;
};

export const replaceRouteToBookingFlow = (
	id,
	pricing,
	booking,
	selectionInfoFromUrl,
) => {
	const { date, time, variantId, pax } = selectionInfoFromUrl;
	const couponCode = getCouponCodeFromUrl(
		browserHistory.getCurrentLocation(),
	);
	const finalLocation = getRoutingUrl(
		id,
		pricing,
		booking,
		selectionInfoFromUrl,
	);
	const newQuery = getSelectionStateQuery({
		date,
		time,
		variantId,
		pax,
		couponCode,
	});
	const newLocation = browserHistory.createLocation({
		pathname: finalLocation.pathname,
		query: { ...newQuery },
	});
	browserHistory.replace(newLocation);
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

export const hasValidDate = (pricing, dateFromUrl) => {
	const availableDates = PricingUtils.getAvailableDates(pricing);
	return availableDates.has(dateFromUrl);
};

export const hasValidTime = (pricing, dateFromUrl, timeFromUrl) => {
	const { inventoryMapByDateTime } = pricing;
	return (
		inventoryMapByDateTime.hasIn([dateFromUrl, timeFromUrl]) ||
		(isFlexiProduct(pricing) && timeFromUrl === FLEXIBLE_START_TIME)
	);
};

export const hasValidVariantUnderTime = (
	pricing,
	dateFromUrl,
	timeFromUrl,
	variantFromUrl,
) => {
	const variantId = Number(variantFromUrl);
	const { inventoryMapByDateTime } = pricing;
	if (
		hasValidTime(pricing, dateFromUrl, timeFromUrl) &&
		inventoryMapByDateTime.hasIn([dateFromUrl, timeFromUrl])
	) {
		return inventoryMapByDateTime
			.getIn([dateFromUrl, timeFromUrl])
			.some(({ tourId }) => tourId === variantId);
	}
	return false;
};

export const hasValidVariant = (pricing, dateFromUrl, variantFromUrl) => {
	const variantId = Number(variantFromUrl);
	const variantList = getVariantList(pricing, dateFromUrl);
	return !!variantList.find(
		({ id: tourId, isAvailable }) =>
			variantId === Number(tourId) && isAvailable,
	);
};

export const hasValidTimeUnderVariant = (
	pricing,
	dateFromUrl,
	variantFromUrl,
	timeFromUrl,
) => {
	if (hasValidVariant(pricing, dateFromUrl, variantFromUrl)) {
		const { inventoryMap, tours } = pricing;
		if (inventoryMap.hasIn([dateFromUrl, variantFromUrl])) {
			return (
				inventoryMap
					.getIn([dateFromUrl, variantFromUrl])
					.some(({ startTime }) => startTime === timeFromUrl) ||
				(isFlexiProduct({ tours }) &&
					timeFromUrl === FLEXIBLE_START_TIME)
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
	variantFromUrl,
	paxFromUrl,
) => {
	if (!paxFromUrl || !Object.entries(paxFromUrl).length) {
		return null;
	}
	if (
		hasValidVariantUnderTime(
			pricing,
			dateFromUrl,
			timeFromUrl,
			variantFromUrl,
		) &&
		hasValidTimeUnderVariant(
			pricing,
			dateFromUrl,
			variantFromUrl,
			timeFromUrl,
		)
	) {
		const { inventoryMapByDateTime } = pricing;
		const variantId = Number(variantFromUrl);
		const inventorySlot = inventoryMapByDateTime
			.getIn([dateFromUrl, timeFromUrl])
			.find(({ tourId }) => tourId === variantId);
		if (inventorySlot) {
			const {
				finalPriceProfile: { type: profileType, groups, persons },
			} = inventorySlot;
			const { maxPax, minPax } = PricingUtils.getMinMaxPax(
				inventorySlot,
				pricing,
				cookies,
			);
			if (profileType === PROFILE_TYPE.PER_PERSON) {
				const personTypes = persons.map(person => person.get('type'));
				const selections = Gen.fromEntries(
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

export default {
	getTitle,
	getCanonicalUrl,
	getMetaDescription,
	getBookingFlowUrl,
	getSchedule,
	getFlexiTours,
	getVariantList,
	showCashbackInfoSection,
	hideFooterOnMobileBookingFlow,
	hideMobileStickyFooter,
	getMinPriceOfTourId,
	getNextDatesAvailable,
	getFirstAvailableTimeAcrossVariants,
	getFirstAvailableTimeInVariant,
	isSingleDateProduct,
	isSingleVariantProduct,
	isSingleTimeProduct,
	isUnavailableProduct,
	isSeatmap,
	hasSeatingChart,
	routeToBookingFlow,
	replaceRouteToBookingFlow,
	isFixedTypeProduct,
	hasValidCurrencyCode,
	hasValidLanguageCode,
	hasValidSourcePiid,
	hasValidDate,
	hasValidTime,
	hasValidVariantUnderTime,
	hasValidVariant,
	hasValidTimeUnderVariant,
	hasValidPax,
	getValidPax,
};
