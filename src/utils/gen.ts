import type { TIntlAdapter } from 'I18n/types';

import {
	BANNER_IMAGE_SIZE,
	BANNER_PLATFORM,
	BLOGS_SUPPORTED_LANG,
	COUNTRY_CODES,
	PAGE_TYPE,
	PRODUCT_BANNER_SIZE,
	UNIT_ABBREVIATIONS,
} from 'Constants/constants';

export const truncateWithEllipsis = ({ text = '', limit = 54 }) => {
	if (text?.length < limit) {
		return text;
	}

	if (limit <= 3) {
		return text?.substring(0, limit);
	}

	return `${text?.substring(0, limit - 4)?.trim()}...`;
};

export const getProfileText = (
	ageFrom: any,
	ageTo: any,
	intl: TIntlAdapter,
) => {
	if (ageFrom) {
		if (ageTo) {
			return intl.formatMessage('CP_X_TO_Y_YEAR', ageFrom, ageTo);
		}
		return intl.formatMessage('CP_ABOVE_X_YEAR', ageFrom);
	}
	if (ageTo) {
		return intl.formatMessage('CP_UNDER_X_YEAR', ageTo);
	}
	return intl.t('CP_ANY_AGE');
};

export const floorPrice = (price: any) => {
	return Math.floor(parseFloat(price));
};

export const truncateNumber = (num = 0, truncateAfter = 3) => {
	if (num < 10 ** (truncateAfter - 1)) return num.toString();
	let truncatedNumber = num;
	for (let i = UNIT_ABBREVIATIONS.length - 1; i >= 0; i--) {
		const truncationSize = 10 ** ((i + 1) * 3);
		if (num >= truncationSize) {
			// @ts-expect-error TS(2322): Type 'string' is not assignable to type 'number'.
			truncatedNumber =
				Number(
					toFixedWithPrecision(num / truncationSize, 1),
				).toLocaleString() + UNIT_ABBREVIATIONS[i];
			break;
		}
	}
	return truncatedNumber.toString();
};

const toFixedWithPrecision = (num: any, precision: any) => {
	const precisionExp = 10 ** precision;
	return Math.trunc(Math.round(num * precisionExp)) / precisionExp;
};

/**
 * Convert a number to millions (e.g., 32000000 -> 32, 3200000 -> 3.2, 320000 -> 0.32)
 */
export const convertToMillions = (count: number | string): number => {
	const numCount = typeof count === 'string' ? parseInt(count, 10) : count;
	return numCount / 1_000_000;
};

const isObject = (item: any) => {
	return item && typeof item === 'object' && !Array.isArray(item);
};

export const customMergeDeep = (target: any, source: any) => {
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

export const getSanitizedCityName = (cityName: any) => {
	return cityName.toUpperCase().replace(/-/g, '_');
};

export const jsonEquals = (a: any, b: any) => {
	return JSON.stringify(a) === JSON.stringify(b);
};

export const checkTimerBannerStrip = () =>
	!!document?.querySelector('.timer-banner');

export const hashCode = (input: any) => {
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
 * fallback to spread operator post upgrading - target > ES2015
 */
export const combineUnique = (oldItems: string[] = [], newItems: string[]) =>
	Array.from(new Set([...oldItems, ...newItems]));

export const getNodeFromClassName = (className: any) => {
	if (document) {
		return document.querySelector(`.${className}`);
	}
	return null;
};

export const getHeightForContainerInPixels = (node: any) =>
	node && node.getBoundingClientRect()
		? node.getBoundingClientRect().height
		: 0;

export const takeOutKeys = (obj: any) => Object.keys(obj)?.sort();

export const fromEntries = (iterable: any) =>
	[...iterable].reduce(
		(obj, [key, val]) => Object.assign(obj, { [key]: val }),
		{},
	);

export const isEmptyString = (val: any) => val && val.trim().length > 0;

export const isNonEmptyObject = (obj: any) =>
	obj && typeof obj === 'object' && Object.keys(obj).length > 0;

// @ts-expect-error TS(7006): Parameter 'pageType' implicitly has an 'any' type.
export const getBannerDimensions = (pageType, isMobile = false) => {
	const platformType = isMobile
		? BANNER_PLATFORM.MOBILE
		: BANNER_PLATFORM.DESKTOP;
	if (pageType === PAGE_TYPE.EXPERIENCE) {
		// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
		const height = PRODUCT_BANNER_SIZE[platformType].HEIGHT;
		// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
		const width = PRODUCT_BANNER_SIZE[platformType].WIDTH;
		return { height, width };
	}
	// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
	const height = BANNER_IMAGE_SIZE[platformType].HEIGHT;
	// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
	const width = BANNER_IMAGE_SIZE[platformType].WIDTH;
	return { height, width };
};

export const filterPredicateFactory = () => {
	const searchResultsByQuery = {};
	return (results: any) => {
		const { query, list } = results;
		// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
		if (searchResultsByQuery[query]) {
			// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
			return searchResultsByQuery[query];
		}
		const filteredList = list.filter((listElement: any) => {
			const { selectionText } = listElement;
			return selectionText?.toLowerCase().includes(query.toLowerCase());
		});
		// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
		searchResultsByQuery[query] = filteredList;
		return filteredList;
	};
};

// @ts-expect-error TS(7006): Parameter 'className' implicitly has an 'any' type... Remove this comment to see the full error message
export const checkIfClassNameExistsInList = (list = [], className) => {
	let result = false;
	list.forEach(node => {
		result = !!(
			node &&
			(node as any).className &&
			String((node as any).className).trim() === className
		);
	});
	return result;
};

export const sortObjectAlphabetically = (objIds: any) =>
	objIds.sort((a: any, b: any) => a.localeCompare(b));

export const flatten = (obj: any) => {
	let flattenedArray = [];
	for (const item in obj) {
		flattenedArray.push(...obj[item]);
	}
	return flattenedArray;
};

// @ts-expect-error TS(7006): Parameter 'func' implicitly has an 'any' type.
export function debounce(func, wait, immediate = false) {
	// @ts-expect-error TS(7034): Variable 'timeout' implicitly has type 'any' in so... Remove this comment to see the full error message
	let timeout;

	function cancel() {
		// @ts-expect-error TS(7005): Variable 'timeout' implicitly has an 'any' type.
		if (timeout !== undefined) {
			// @ts-expect-error TS(7005): Variable 'timeout' implicitly has an 'any' type.
			clearTimeout(timeout);
		}
	}

	function debouncedFn() {
		// @ts-expect-error TS(2683): 'this' implicitly has type 'any' because it does n... Remove this comment to see the full error message
		let context = this,
			args = arguments;
		// @ts-expect-error TS(7005): Variable 'timeout' implicitly has an 'any' type.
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

export const throttle = (func: any, delay: any) => {
	let flag = true;

	// @ts-expect-error TS(7019): Rest parameter 'args' implicitly has an 'any[]' ty... Remove this comment to see the full error message
	return function (...args) {
		// @ts-expect-error TS(2683): 'this' implicitly has type 'any' because it does n... Remove this comment to see the full error message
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

export const isWhatsAppUser = (userCountryCode: any) =>
	userCountryCode !== COUNTRY_CODES.US.ISO2;

export const checkIfErrorPage = (pageType: any) =>
	[PAGE_TYPE.ERROR, PAGE_TYPE.NOT_FOUND].includes(pageType);

export const scrollElementToBelowHeader = (
	elementRef: HTMLElement,
	offset = 0,
	isMobile = false,
) => {
	const containerCurrentYPos = parseInt(
		elementRef.getBoundingClientRect().top.toString(),
	);

	const elementSelector = !isMobile ? '.header-wrapper' : '.mobile-header';

	const headerHeight = parseInt(
		document
			.querySelector(elementSelector)
			?.getBoundingClientRect()
			.height.toString()!,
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

export const isBlogSupportedLang = (currentLanguage: any) =>
	BLOGS_SUPPORTED_LANG.some(lang => lang === currentLanguage);

export const requestInterval = (fn: any, delay: any) => {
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
		if (!stop) (handle as any).value = requestAnimFrame(loop);
		let current = new Date().getTime(),
			delta = current - start;
		if (delta >= delay) {
			fn();
			start = new Date().getTime();
		}
	}

	(handle as any).value = requestAnimFrame(loop);
	return handle;
};

export const checkIfStudentDiscountPage = (pageType: any) =>
	pageType === PAGE_TYPE.STUDENT_GRADUATE_DISCOUNT;

export const checkIfSitemapPage = (pageType: string) =>
	pageType === PAGE_TYPE.CITIES_SITEMAP ||
	pageType === PAGE_TYPE.COLLECTIONS_SITEMAP;

/**
 * Queries the dom element multiple times over an interval (warning: should not be used commonly)
 * @param selector string: DOM Selector: id, class etc.
 * @param tries number: No of times we want to try
 * @param delay number: Delay between each query attempt
 */
export const deseparatelyGetDomEl = (selector: any, tries = 3, delay = 500) => {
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

export const deferByMs = (ms = 0) =>
	new Promise(resolve => {
		setTimeout(resolve, ms || 0);
	});

let allAccordions: NodeListOf<Element> | null;
export const getAccordionIndex = ({
	target,
	selector,
}: {
	target: EventTarget;
	selector: string;
}) => {
	if (!allAccordions?.length) {
		try {
			allAccordions = document.querySelectorAll(
				selector,
			) as NodeListOf<Element> | null;
			if (!allAccordions) {
				throw Error(selector + ' DOM elements not be found');
			}
		} catch (err) {
			return -1;
		}
	}
	return Array.from(allAccordions).findIndex(
		node => target === node || node.contains(target as Element),
	);
};

export const onEnterKeyPress = (
	e: React.KeyboardEvent,
	callbackFunction: Function,
	...args: any[]
) => {
	if (e.key === 'Enter') callbackFunction(...args);
};

export const createSanitisedIdentifer = (str: string) =>
	str?.toUpperCase()?.replace(/ /g, '_')?.replace(/-/g, '_');

export const generateFilterKey = (...ids: Array<string | number>) =>
	ids.join('-');

export const checkIsCorrectNumType = (
	value: any,
	dataType: 'INT' | 'FLOAT',
) => {
	if (value && (dataType === 'INT' || dataType === 'FLOAT') && isNaN(value)) {
		return false;
	} else if (
		value &&
		dataType === 'INT' &&
		!isNaN(value) &&
		!Number.isInteger(parseFloat(value))
	)
		return false;
	return true;
};

export const isSubstring = (
	str: string,
	substr: string,
	caseInsensitive: boolean,
) => {
	if (caseInsensitive)
		return str?.toUpperCase()?.search(substr?.toUpperCase()) !== -1;
	return str?.search(substr) !== -1;
};

export const partialObjectEquals = <
	A extends Record<string, any>,
	B extends Record<string, any>,
>(
	objectA: A,
	objectB: B,
	exclusionKeyList: Array<keyof A | keyof B>,
): boolean => {
	if (!objectA || !objectB) return false;
	const keysA = Object.keys(objectA ?? {});
	const keysB = Object.keys(objectB ?? {});

	return keysA.concat(keysB).every(key => {
		if (exclusionKeyList.includes(key)) return true;
		return objectA[key] === objectB[key];
	});
};

export function isElementInViewport(
	el: HTMLElement,
	offsetTop = 0,
	offsetBottom = 0,
) {
	const rect = el.getBoundingClientRect();

	return (
		rect.top >= offsetTop &&
		rect.bottom <=
			(window.innerHeight - offsetBottom ||
				document.documentElement.clientHeight - offsetBottom)
	);
}

export function parseMarkdownToList(markdown: string): string[] {
	const lines: string[] = markdown?.split('\n');
	const result: string[] = [];
	const stack: { level: number; list: any[] }[] = [
		{ level: 0, list: result },
	];

	lines?.forEach((line: string) => {
		const match = line.match(/^(\s*)- (.*)/);
		if (match) {
			const indent: number = match[1].length;
			const text: string = match[2];
			const level: number = indent / 4 + 1;

			while (stack.length > 1 && stack[stack.length - 1].level >= level) {
				stack.pop();
			}

			const currentList = stack[stack.length - 1].list;
			const newItem = { text, children: [] };
			currentList.push(newItem);
			stack.push({ level, list: newItem.children });
		} else if (line.trim()) {
			const currentList = stack[stack.length - 1].list;
			currentList.push({ text: line.trim(), children: [] });
		}
	});

	function flattenList(items: any[]): any[] {
		return items?.map(item => {
			if (item?.children?.length > 0) {
				return {
					text: item?.text,
					children: flattenList(item?.children),
				};
			}
			return item?.text;
		});
	}

	return flattenList(result);
}

export const checkIframeEmbedValid = (headers: any, origin: any) => {
	const xFrameOptions = headers.get('x-frame-options');
	const contentSecurityPolicy = headers.get('content-security-policy');
	const accessControlAllowOrigin = headers.get('access-control-allow-origin');
	const accessControlAllowCredentials = headers.get(
		'access-control-allow-credentials',
	);

	if (xFrameOptions) {
		if (
			xFrameOptions === 'DENY' ||
			xFrameOptions === 'SAMEORIGIN' ||
			xFrameOptions.startsWith('ALLOW-FROM')
		) {
			return false;
		}
	}

	if (contentSecurityPolicy) {
		const cspDirectives = contentSecurityPolicy
			.split(';')
			.map((d: any) => d.trim());
		const frameAncestorsDirective = cspDirectives.find((d: any) =>
			d.startsWith('frame-ancestors'),
		);
		if (frameAncestorsDirective) {
			return false;
		}
	}

	if (accessControlAllowCredentials === 'true') {
		if (accessControlAllowOrigin !== origin) {
			return false;
		}
	}

	if (accessControlAllowOrigin) {
		if (
			accessControlAllowOrigin !== '*' &&
			accessControlAllowOrigin !== origin
		) {
			return false;
		}
	}

	return true;
};

/**
 * Base slug for product page `.accordion-content` element ids.
 * Keep in sync with `Containers/common/productPage` `generateNavigationSections`
 * (before duplicate heading suffixes like `-1`, `-2`).
 */
export const getBaseSlugForProductPageSectionHeading = (
	heading: string,
	accordionNodeIndex: number,
): string =>
	heading
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-|-$/g, '') || `section-${accordionNodeIndex}`;

export type TProductPageNavSectionRef = {
	readonly sectionId: string;
	readonly label: string;
};

/**
 * Resolves scroll targets for `?scrollTo=` when URLs use labels or mixed case
 * but DOM ids are slugified.
 */
export const resolveProductPageScrollSectionElement = (
	sectionId: string,
	navigatorSections?: readonly TProductPageNavSectionRef[],
): HTMLElement | null => {
	const byId = document.getElementById(sectionId);
	if (byId) {
		return byId;
	}

	const byLabel = navigatorSections?.find(
		s => s.label === sectionId,
	)?.sectionId;
	if (byLabel) {
		const byLabelEl = document.getElementById(byLabel);
		if (byLabelEl) {
			return byLabelEl;
		}
	}

	const slug = getBaseSlugForProductPageSectionHeading(sectionId, 0);
	if (slug !== sectionId) {
		const bySlug = document.getElementById(slug);
		if (bySlug) {
			return bySlug;
		}
	}

	return null;
};
