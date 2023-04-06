import Router from 'next/router';

import { format, localDateToJsDate } from 'Utils/dateUtils';

import {
	BANNER_IMAGE_SIZE,
	BANNER_PLATFORM,
	BLOGS_SUPPORTED_LANG,
	COUNTRY_CODES,
	LANGS_WITH_COMMA_IN_PRICE,
	PAGE_TYPE,
	PRODUCT_BANNER_SIZE,
	STORE_ENTITY_TYPE,
	STORE_JS_VERSION,
	TRAILING_CURRENCY_SYMBOLS_LANGS,
	UNIT_ABBREVIATIONS,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import { clear, read, write } from './localStorageUtils';
import {
	isAlphabeticString,
	replaceDotByComma,
	stripUnnecessaryDecimals,
} from './stringUtils';

export const truncateWithEllipsis = ({ text = '', limit = 54 }) => {
	if (text?.length < limit) {
		return text;
	}

	if (limit <= 3) {
		return text?.substring(0, limit);
	}

	return `${text?.substring(0, limit - 4)?.trim()}...`;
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
 * @param {number} price: Price Value as a Number
 * @param {object} currency: Currency object with localSymbol and precision
 * @param truncate: Boolean value which governs whether the resulting price is truncated or not
 * @param truncateAfter: Integer that specifies the minimum digits a number should be for it to be truncated (truncate parameter should be true)
 */
export const formatPrice = (
	price,
	currency,
	truncate = false,
	truncateAfter = 3,
) => {
	if (!currency) return '';

	const { localSymbol } = currency;
	let space = '';
	if (isAlphabeticString(localSymbol)) space = ' ';

	// check to show currency before / after the amount
	const lang = Router?.router?.query?.lang || 'en';
	const showCurrencySymbolAfterAmount =
		TRAILING_CURRENCY_SYMBOLS_LANGS.includes(lang);

	const leadingSymbol = showCurrencySymbolAfterAmount ? '' : localSymbol;
	const trailingSymbol = showCurrencySymbolAfterAmount
		? ` ${localSymbol}`
		: '';

	return `${leadingSymbol}${space}${formatPriceValue(
		price,
		currency,
		truncate,
		truncateAfter,
		lang,
	)}${trailingSymbol}`;
};

export const convertibleFormatPrice = user => {
	const {
		walletCredits,
		walletCurrency,
		baseCurrency,
		walletToBaseCurrencyConversionRate,
	} = user;
	const { code } = walletCurrency;
	const { code: baseCurrencyCode } = baseCurrency;

	if (walletCredits > 0 && code !== baseCurrencyCode) {
		return formatPrice(
			walletCredits * walletToBaseCurrencyConversionRate,
			baseCurrency,
		);
	}
	return formatPrice(walletCredits, walletCurrency);
};

export const floorPrice = price => {
	return Math.floor(parseFloat(price));
};

export const formatPriceValue = (
	price,
	currency,
	truncate = false,
	truncateAfter = 3,
	lang,
) => {
	const { precision } = currency;
	const priceAsString = toFixedWithPrecision(
		parseFloat(price),
		precision || 2,
	);

	const replaceDotByCommaInPrice = LANGS_WITH_COMMA_IN_PRICE.includes(lang);

	if (truncate) {
		const truncatedPrice = truncateNumber(
			parseFloat(priceAsString),
			truncateAfter,
		);
		return replaceDotByCommaInPrice
			? replaceDotByComma(truncatedPrice)
			: truncatedPrice;
	}

	const priceWithUnNecessaryDecimalsStripped = stripUnnecessaryDecimals(
		parseFloat(priceAsString).toFixed(precision).toLocaleString(),
	);

	return replaceDotByCommaInPrice
		? replaceDotByComma(priceWithUnNecessaryDecimalsStripped)
		: priceWithUnNecessaryDecimalsStripped;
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
	return obj;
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

export const isObject = item => {
	return item && typeof item === 'object' && !Array.isArray(item);
};

export const customMergeDeep = (target, source) => {
	let output = Object.assign({}, target);
	if (isObject(target) && isObject(source)) {
		Object.keys(source).forEach(key => {
			if (isObject(source[key])) {
				if (!(key in target))
					Object.assign(output, { [key]: source[key] });
				else output[key] = customMergeDeep(target[key], source[key]);
			} else {
				Object.assign(output, { [key]: source[key] });
			}
		});
	}
	return output;
};

export const getSanitizedCityName = cityName => {
	return cityName.toUpperCase().replace(/-/g, '_');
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
 * @returns {Array}
 */
export const combineUnique = (oldItems = [], newItems) => [
	...oldItems,
	...newItems,
];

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

export const checkTimerBannerStrip = () =>
	!!document?.querySelector('.timer-banner');

export const isEven = n => {
	return n === 0 || !!(n && !(n % 2));
};

export const getFirstOccurringDate = datesArray => {
	if (datesArray?.length === 0) return null;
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
	return [...new Set(a)].filter(x => new Set(b)?.[x]).length > 0;
};

export const removeSubArrayFromArray = (a, b) => {
	return Array.from(new Set([...new Set(a)].filter(x => !new Set(b)?.[x])));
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

export const takeOutKeys = obj => Object.keys(obj)?.sort();

export const fromEntries = iterable =>
	[...iterable].reduce(
		(obj, [key, val]) => Object.assign(obj, { [key]: val }),
		{},
	);

export const isEmptyString = val => val && val.length > 0;

export const getBannerDimensions = (pageType, isMobile = false) => {
	const platformType = isMobile
		? BANNER_PLATFORM.MOBILE
		: BANNER_PLATFORM.DESKTOP;
	if (pageType === PAGE_TYPE.EXPERIENCE) {
		const height = PRODUCT_BANNER_SIZE[platformType].HEIGHT;
		const width = PRODUCT_BANNER_SIZE[platformType].WIDTH;
		return { height, width };
	}
	const height = BANNER_IMAGE_SIZE[platformType].HEIGHT;
	const width = BANNER_IMAGE_SIZE[platformType].WIDTH;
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
			return selectionText?.toLowerCase().includes(query.toLowerCase());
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

export const flatten = obj => {
	let flattenedArray = [];
	for (const item in obj) {
		flattenedArray.push(...obj[item]);
	}
	return flattenedArray;
};

export function debounce(func, wait, immediate = false) {
	let timeout;
	function cancel() {
		if (timeout !== undefined) {
			clearTimeout(timeout);
		}
	}
	function debouncedFn() {
		let context = this,
			args = arguments;
		clearTimeout(timeout);
		timeout = setTimeout(function () {
			timeout = null;
			if (!immediate) func.apply(context, args);
		}, wait);
		if (immediate && !timeout) func.apply(context, args);
	}
	debouncedFn.cancel = cancel;
	return debouncedFn;
}

export const throttle = (func, delay) => {
	let flag = true;

	return function (...args) {
		let context = this;

		if (flag) {
			func.apply(context, args);
			flag = false;

			setTimeout(() => {
				flag = true;
			}, delay);
		}
	};
};

export const throttleAdv = (
	func,
	wait,
	option = { leading: true, trailing: true },
) => {
	if (!option.leading && !option.trailing) return () => null;
	let waiting = false;
	let lastArgs;
	let timeoutId = null;
	const timeoutFn = context => {
		timeoutId = setTimeout(() => {
			if (option.trailing && lastArgs) {
				func.apply(context, lastArgs);
				lastArgs = null;
				if (timeoutId) timeoutId = null;
				timeoutFn(context);
			} else {
				waiting = false;
			}
		}, wait);
	};

	return function () {
		if (!waiting) {
			waiting = true;
			if (option.leading) func.apply(this, arguments);
			timeoutFn(this);
		} else {
			lastArgs = [...arguments];
		}
	};
};

export const isWhatsAppUser = userCountryCode =>
	userCountryCode !== COUNTRY_CODES.US.ISO2;

export const isErrorStatusCode = statusCode => /[45][\d]{2}/.test(statusCode);

export const checkIfErrorPage = pageType =>
	[PAGE_TYPE.ERROR, PAGE_TYPE.NOT_FOUND].includes(pageType);

export const scrollElementToBelowDesktopHeader = (elementRef, offset = 0) => {
	const containerCurrentYPos = parseInt(
		elementRef.getBoundingClientRect().top,
	);
	const headerHeight = parseInt(
		document.querySelector('.header-wrapper')?.getBoundingClientRect()
			.height,
	);
	if (containerCurrentYPos !== headerHeight)
		window.scrollTo({
			top:
				containerCurrentYPos +
				window.pageYOffset -
				headerHeight -
				offset,
			behavior: 'smooth',
		});
};

export const isBlogSupportedLang = currentLanguage =>
	BLOGS_SUPPORTED_LANG.some(lang => lang === currentLanguage);
export const requestInterval = (fn, delay) => {
	let stop = false;
	let requestAnimFrame = (() => {
			return (
				window.requestAnimationFrame ||
				function (callback) {
					window.setTimeout(callback, 1000 / 60);
				}
			);
		})(),
		start = new Date().getTime(),
		handle = {
			stop: () => {
				stop = true;
			},
		};
	function loop() {
		if (!stop) handle.value = requestAnimFrame(loop);
		let current = new Date().getTime(),
			delta = current - start;
		if (delta >= delay) {
			fn();
			start = new Date().getTime();
		}
	}
	handle.value = requestAnimFrame(loop);
	return handle;
};

export const checkIfStudentDiscountPage = pageType =>
	pageType === PAGE_TYPE.STUDENT_GRADUATE_DISCOUNT;

export const generateRandomArray = range => {
	let currentIndex = range,
		randomIndex;
	const array = Array.from({ length: range }).map((_, i) => i);
	while (currentIndex != 0) {
		randomIndex = Math.floor(Math.random() * currentIndex);
		currentIndex--;

		[array[currentIndex], array[randomIndex]] = [
			array[randomIndex],
			array[currentIndex],
		];
	}

	return array;
};

/**
 * Queries the dom element multiple times over an interval (warning: should not be used commonly)
 * @param {selector} string: DOM Selector: id, class etc.
 * @param {tries} number: No of times we want to try
 * @param {delay} number: Delay between each query attempt
 */
export const deseparatelyGetDomEl = (selector, tries = 3, delay = 500) => {
	return new Promise((resolve, reject) => {
		let count = 0;
		const timerId = setInterval(() => {
			const domEl = document.querySelector(selector);
			if (domEl) {
				clearInterval(timerId);
				resolve(domEl);
			} else {
				if (count < tries) count++;
				else {
					clearInterval(timerId);
					reject(new Error('DOM element could not be found'));
				}
			}
		}, delay);
	});
};

export const getDecodedUrlSlugs = (urlSlugs = {}) => {
	const decodedUrlSlugs = {};
	const isObjectEncoded = Object.values(urlSlugs).some(urlSlug =>
		urlSlug.includes('#'),
	);

	if (!isObjectEncoded) return urlSlugs;

	Object.keys(urlSlugs).forEach(lang => {
		decodedUrlSlugs[lang] = urlSlugs[lang].replaceAll('#', '/');
	});

	return decodedUrlSlugs;
};
