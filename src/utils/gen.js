import { fromJS, List } from 'immutable';
import {
	BANNER_IMAGE_SIZE,
	BANNER_TYPES,
	PAGE_TYPE,
	PRODUCT_BANNER_SIZE,
	STORE_ENTITY_TYPE,
	STORE_JS_VERSION,
	TIMER_INFO_EXPERIMENT,
	UNIT_ABBREVIATIONS,
} from 'Constants/constants';
import { read, clear, write } from './localStoreUtils';
import { log } from './logUtils';
import { stripUnnecessaryDecimals } from './stringUtils';
import { computeTimestampFromWildcard } from './timeUrgencyUtils';
import { strings } from 'Constants/strings';
import { format, localDateToJsDate } from 'Utils/dateUtils';

export const truncateWithEllipsis = ({ text = '', limit = 54 }) => {
	if (text.length < limit) {
		return text;
	}

	if (limit <= 3) {
		return text.substring(0, limit);
	}

	return `${text.substring(0, limit - 4)}...`;
};

export const getProfileText = (ageFrom, ageTo) => {
	if (ageFrom) {
		if (ageTo) {
			return strings.formatString(strings.CP_X_TO_Y_YEAR, ageFrom, ageTo);
		}
		return strings.formatString(strings.CP_ABOVE_X_YEAR, ageFrom);
	}
	if (ageTo) {
		return strings.formatString(strings.CP_UNDER_X_YEAR, ageTo);
	}
	return strings.CP_ANY_AGE;
};

/**
 * Formats the price with currency symbol and its precision
 * @param price: Price Value as a Number
 * @param currency: Currency object with localSymbol and precision
 * @param truncate: Boolean value which governs whether the resulting price is truncated or not
 * @param truncateAfter: Integer that specifies the minimum digits a number should be for it to be truncated (truncate parameter should be true)
 */
export const formatPrice = (
	price,
	currency,
	truncate = false,
	truncateAfter = 3,
) => {
	const { localSymbol } = currency;
	return `${localSymbol}${formatPriceValue(
		price,
		currency,
		truncate,
		truncateAfter,
	)}`;
};

export const floorPrice = price => {
	return Math.floor(parseFloat(price));
};

export const formatPriceValue = (
	price,
	currency,
	truncate = false,
	truncateAfter = 3,
) => {
	const { precision } = currency;
	const priceAsString = toFixedWithPrecision(
		parseFloat(price),
		precision || 2,
	);
	if (truncate) {
		return truncateNumber(parseFloat(priceAsString), truncateAfter);
	}
	return stripUnnecessaryDecimals(parseFloat(priceAsString).toLocaleString());
};

export const truncateNumber = (num = 0, truncateAfter = 3) => {
	if (num < 10 ** (truncateAfter - 1)) return num.toString();
	let truncatedNumber = num;
	for (let i = UNIT_ABBREVIATIONS.length - 1; i >= 0; i--) {
		const truncationSize = 10 ** ((i + 1) * 3);
		if (num >= truncationSize) {
			truncatedNumber =
				Number(
					toFixedWithPrecision(num / truncationSize, 1),
				).toLocaleString() + UNIT_ABBREVIATIONS[i];
			break;
		}
	}
	return truncatedNumber.toString();
};

export const toFixedWithPrecision = (num, precision) => {
	const precisionExp = 10 ** precision;
	return Math.trunc(Math.round(num * precisionExp)) / precisionExp;
};

/* @deprecated */
export const clone = obj => {
	return fromJS(obj).toJS();
};

export const sanitizeStore = () => {
	const storejsVersionInBrowser = read(`${STORE_ENTITY_TYPE.STORE_VERSION}`);
	if (storejsVersionInBrowser) {
		if (storejsVersionInBrowser !== STORE_JS_VERSION) {
			clear();
		}
	}
	write(`${STORE_ENTITY_TYPE.STORE_VERSION}`, STORE_JS_VERSION);
};

export const customMergeDeep = (a, b) => {
	// both a and b are typed-immutable records and merge list is not supported in typed-immutable, hence doing this.
	// https://github.com/typed-immutable/typed-immutable/issues/35#issuecomment-245569946
	// TODO: We should try typescript for type safety.
	const rawA = a.toJS();
	const rawB = b.toJS();
	const iA = fromJS(rawA);
	const iB = fromJS(rawB);
	return iA.mergeDeep(iB);
};

export const getSanitizedCityName = cityName => {
	return cityName.replace('-', '_').toUpperCase();
};

export const selectTextInNode = node => {
	if (document.selection) {
		const range = document.body.createTextRange();
		range.moveToElementText(node);
		range.select();
	} else if (window.getSelection) {
		const range = document.createRange();
		range.selectNodeContents(node);
		window.getSelection().removeAllRanges();
		window.getSelection().addRange(range);
	}
};

export const htmlToString = html => {
	if (!html) return html;
	const str = html.replace(/<\/?[^>]+(>|$)/g, ' ');
	return str.replace(/"/g, '“');
};

export const jsonEquals = (a, b) => {
	return JSON.stringify(a) === JSON.stringify(b);
};

export const hashCode = input => {
	let hash = 0;
	if (input.length === 0) return hash;
	for (let i = 0; i < input.length; i++) {
		const char = input.charCodeAt(i);
		hash = (hash << 5) - hash + char;
		hash &= hash; // Convert to 32bit integer
	}
	return hash;
};

/**
 * Combines dest with source with unique constraint
 * @param oldItems array or immutable list that contains the starting items(primitives)
 * @param newItems new array/List of items to be pushed
 * @returns {Immutable.List}
 */
export const combineUnique = (oldItems, newItems) => {
	let combined = new List(oldItems);
	for (const item of newItems) {
		if (combined.indexOf(item) === -1) combined = combined.push(item);
	}
	return combined;
};

/**
 * @param start integer
 * @param end integer
 * @returns array of numbers from minOf(start, end) to maxOf(start, end)(exclusive)
 */
export const range = (start, end) => {
	let s = start;
	let e = end;
	if (e < s) {
		s = end;
		e = start;
	}

	return new Array(e - s).fill(0).map((_, i) => i + s);
};

export const checkTimerBannerStrip = () => {
	return document ? !!document.querySelector('.timer-banner') : false;
};

export const isEven = n => {
	return n === 0 || !!(n && !(n % 2));
};

export const getFirstOccurringDate = datesArray => {
	if (datesArray && datesArray.length === 0) return null;
	let closestDateIndex = 0;
	let closestDate = Infinity;
	datesArray.forEach((date, i) => {
		const dateObj = Date.now(date);
		if (dateObj < closestDate) {
			closestDate = dateObj;
			closestDateIndex = i;
		}
	});
	return format(
		localDateToJsDate(datesArray[closestDateIndex]),
		'mmmm d, yyyy',
	);
};

export const ifIntersectionBetweenArraysExists = (a, b) => {
	return [...new Set(a)].filter(x => new Set(b).has(x)).length > 0;
};

export const removeSubArrayFromArray = (a, b) => {
	return Array.from(new Set([...new Set(a)].filter(x => !new Set(b).has(x))));
};

export const getValidBannerInfoFromLocalStore = (
	location,
	currentCity,
	bannerDataFromLocalStore,
) => {
	const bannerType = bannerDataFromLocalStore.type;
	switch (bannerType) {
		case BANNER_TYPES.COUPON: {
			const currentTourGroupId = location.query.id;
			const tourGroupIdFromStore = bannerDataFromLocalStore.validId;
			return currentTourGroupId === tourGroupIdFromStore &&
				!location.pathname.includes('category')
				? bannerDataFromLocalStore
				: null;
		}
		default: {
			const currentCityFromStore = bannerDataFromLocalStore.validCity;
			return currentCityFromStore === currentCity
				? bannerDataFromLocalStore
				: null;
		}
	}
};

export const checkBannerInfoInLocalStore = (bannerInfo, storeValue) =>
	storeValue.d === bannerInfo.d &&
	storeValue.c === bannerInfo.c &&
	storeValue.t === bannerInfo.t &&
	storeValue.t === bannerInfo.t &&
	storeValue.type === bannerInfo.type &&
	storeValue.displayType === bannerInfo.displayType &&
	storeValue.onClose === bannerInfo.onClose &&
	storeValue.platform === bannerInfo.platform &&
	storeValue.tnc === bannerInfo.tnc &&
	storeValue.desc === bannerInfo.desc &&
	storeValue.actionPrimary === bannerInfo.actionPrimary &&
	storeValue.actionSecondary === bannerInfo.actionSecondary &&
	storeValue.formHint === bannerInfo.formHint &&
	storeValue.background === bannerInfo.background &&
	storeValue.isBannerSticky === bannerInfo.isBannerSticky;

export const getBannerInfo = (location, city) => {
	const bannerInfoRaw = location.query.bi;
	const currentCity = city.get('currentCityCode');
	let bannerInfo;
	if (bannerInfoRaw) {
		try {
			bannerInfo = JSON.parse(decodeURIComponent(atob(bannerInfoRaw)));
			bannerInfo.isValid = true;
			if (bannerInfo.wildCard) {
				bannerInfo.d =
					computeTimestampFromWildcard(bannerInfo.wildCard) ||
					bannerInfo.d;
			}
			const storeValue = read(TIMER_INFO_EXPERIMENT);
			if (
				storeValue &&
				checkBannerInfoInLocalStore(bannerInfo, storeValue)
			) {
				storeValue.openModal = true;
				storeValue.validCity = currentCity;
				storeValue.validId = location.query ? location.query.id : null;
				write(TIMER_INFO_EXPERIMENT, storeValue);
				return storeValue;
			}
			bannerInfo.openModal = true;
			bannerInfo.validCity = currentCity;
			bannerInfo.validId = location.query ? location.query.id : null;
			// Can add some checks before writing to local storage
			write(TIMER_INFO_EXPERIMENT, bannerInfo);
			return bannerInfo;
		} catch (e) {
			log(e);
		}
	}
	//Take info from local store with checks if present otherwise send a false bannerInfo
	const bannerInfoFromStore = read(TIMER_INFO_EXPERIMENT);
	const validBannerInfoFromLocalStore = bannerInfoFromStore
		? getValidBannerInfoFromLocalStore(
				location,
				currentCity,
				bannerInfoFromStore,
		  )
		: null;
	return validBannerInfoFromLocalStore || { isValid: false };
};

export const makeTwoDigit = number => `0${number}`.slice(-2);
export const assignPositiveValuedPropertyToObject = (object, value, key) =>
	value ? { ...object, [key]: value } : object;

export const getNodeFromClassName = className => {
	if (document) {
		return document.querySelector(`.${className}`);
	}
	return null;
};

export const getHeightForContainerInPixels = node =>
	node && node.getBoundingClientRect()
		? node.getBoundingClientRect().height
		: 0;

export const getWidthForContainerInPixels = node =>
	node && node.getBoundingClientRect()
		? node.getBoundingClientRect().width
		: 0;

export const getLeftForContainerInPixels = node =>
	node && node.getBoundingClientRect()
		? node.getBoundingClientRect().left
		: 0;

export const takeOutKeys = obj => obj.keySeq().sort().toArray();

export const fromEntries = iterable =>
	[...iterable].reduce(
		(obj, [key, val]) => Object.assign(obj, { [key]: val }),
		{},
	);

export const isEmptyString = val => val && val.length > 0;

export const getBannerDimensions = pageType => {
	if (pageType === PAGE_TYPE.EXPERIENCE) {
		const height = PRODUCT_BANNER_SIZE.HEIGHT;
		const width = PRODUCT_BANNER_SIZE.WIDTH;
		return { height, width };
	}
	const height = BANNER_IMAGE_SIZE.HEIGHT;
	const width = BANNER_IMAGE_SIZE.WIDTH;
	return { height, width };
};

export const filterPredicateFactory = () => {
	const searchResultsByQuery = {};
	return results => {
		const { query, list } = results;
		if (searchResultsByQuery[query]) {
			return searchResultsByQuery[query];
		}
		const filteredList = list.filter(listElement => {
			const { selectionText } = listElement;
			return selectionText.toLowerCase().includes(query.toLowerCase());
		});
		searchResultsByQuery[query] = filteredList;
		return filteredList;
	};
};

export const getAppMetaTags = () => {
	const tags = [
		'<meta name="twitter:card" content="app" />',
		'<meta name="twitter:site" content="@headout" />',
		'<meta name="twitter:description" content="Headout Inc. is an on-demand mobile concierge service that helps travelers and natives to discover and book tours, local experiences and various other activities on the go." />',
		'<meta name="twitter:app:id:iphone" content="899327000" />',
		'<meta name="twitter:app:id:ipad" content="899327000" />',
		'<meta name="twitter:app:id:googleplay" content="com.tourlandish.chronos" />',
	];
	return tags.reduce((tag, allTags) => `${allTags} \n ${tag}`, '');
};

export const getBookingHeaderHeight = () => {
	const headerNode = document.getElementsByClassName(
		'header-component-wrapper',
	)[0];
	return headerNode.offsetHeight;
};

export const getMobileHeaderHeight = () => {
	const headerNode = document.querySelector('.mobile-header');
	return headerNode.offsetHeight;
};

export const checkIfClassNameExistsInList = (list = [], className) => {
	let result = false;
	list.forEach(node => {
		result = !!(
			node &&
			node.className &&
			String(node.className).trim() === className
		);
	});
	return result;
};

export const sortObjectAlphabetically = objIds =>
	objIds.sort((a, b) => a.localeCompare(b));
