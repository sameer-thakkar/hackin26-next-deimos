import defaultsDeep from 'lodash/defaultsDeep';

import dayjs from 'Utils/dayjsUtil';
import {
	checkIfWhitelabelledHost,
	getWhitelabeledHostBasicInfo,
} from 'Utils/hostUtils';
import { getBaseUrl } from 'Utils/urlUtils';

import {
	ACTIVE_LANGUAGE_CODES,
	COOKIE,
	LANGS_WITH_SPECIAL_PERCENTAGE_FORMATTING,
	MICROSOFT_LCID_MAP,
	SEO_NON_INDEXABLE_LANGUAGE_CODES,
} from 'Constants/constants';

import { localizedMetaDataLabels } from 'Static/json/localisedMetaData';
import { getWhitelabelledLocalizedMetaDataLabels } from 'Static/json/whitelabelledLocalisedMetaLabels';
import { EN } from 'Static/labels/english';

import 'dayjs/locale/fr';
import 'dayjs/locale/es';
import 'dayjs/locale/de';
import 'dayjs/locale/it';
import 'dayjs/locale/pt';
import 'dayjs/locale/nl';
import 'dayjs/locale/ja';
import 'dayjs/locale/ko';
import 'dayjs/locale/zh-cn';
import 'dayjs/locale/zh-tw';
import 'dayjs/locale/ar';
import 'dayjs/locale/pl';
import 'dayjs/locale/id';
import 'dayjs/locale/ru';
import 'dayjs/locale/da';
import 'dayjs/locale/ro';
import 'dayjs/locale/tr';
import 'dayjs/locale/sv';
import 'dayjs/locale/nb';

export const initGlobalLocale = ({
	lang,
	cookies,
}: {
	lang: string;
	cookies: Record<string, any>;
}) => {
	let localeCode = lang || cookies[COOKIE.CONTENT_LANG];
	if (!localeCode) {
		return;
	}
	// dayJS does not recognize zh-hans & zh-hant as locale codes
	if (localeCode === 'zh-hans') {
		localeCode = 'zh-cn';
	} else if (localeCode === 'zh-hant') {
		localeCode = 'zh-tw';
	}
	// Set language from dayJS
	dayjs.locale(localeCode);
};

const langExportNameMap = {
	en: 'EN',
	fr: 'FR',
	it: 'IT',
	es: 'ES',
	de: 'DE',
	pt: 'PT',
	nl: 'NL',
	ja: 'JA',
	ko: 'KO',
	'zh-hans': 'ZH_HANS',
	'zh-hant': 'ZH_HANT',
	ar: 'AR',
	pl: 'PL',
	id: 'ID',
	ru: 'RU',
	da: 'DA',
	no: 'NO',
	ro: 'RO',
	tr: 'TR',
	sv: 'SV',
};

const langStrings = {
	en: EN,
	fr: () => import(`Static/labels/français`),
	it: () => import(`Static/labels/italiano`),
	es: () => import(`Static/labels/español`),
	de: () => import(`Static/labels/deutsch`),
	pt: () => import(`Static/labels/português`),
	nl: () => import(`Static/labels/nederlands`),
	ja: () => import(`Static/labels/japanese`),
	ko: () => import(`Static/labels/korean`),
	'zh-hans': () => import(`Static/labels/simplifiedChinese`),
	'zh-hant': () => import(`Static/labels/traditionalChinese`),
	ar: () => import(`Static/labels/arabic`),
	pl: () => import(`Static/labels/polish`),
	id: () => import(`Static/labels/indonesian`),
	ru: () => import('Static/labels/russian'),
	da: () => import('Static/labels/danish'),
	no: () => import('Static/labels/norwegian'),
	ro: () => import('Static/labels/romanian'),
	tr: () => import('Static/labels/turkish'),
	sv: () => import('Static/labels/swedish'),
};

const whitelabelledLangStrings = {
	en: () => import('Static/labels/whitelabelledLabels/english'),
	ru: () => import('Static/labels/whitelabelledLabels/russian'),
	sv: () => import('Static/labels/whitelabelledLabels/swedish'),
	ro: () => import('Static/labels/whitelabelledLabels/romanian'),
	pt: () => import('Static/labels/whitelabelledLabels/português'),
	pl: () => import('Static/labels/whitelabelledLabels/polish'),
	id: () => import('Static/labels/whitelabelledLabels/indonesian'),
	no: () => import('Static/labels/whitelabelledLabels/norwegian'),
	da: () => import('Static/labels/whitelabelledLabels/danish'),
	es: () => import('Static/labels/whitelabelledLabels/español'),
	fr: () => import('Static/labels/whitelabelledLabels/français'),
	it: () => import('Static/labels/whitelabelledLabels/italiano'),
	de: () => import('Static/labels/whitelabelledLabels/deutsch'),
	nl: () => import('Static/labels/whitelabelledLabels/nederlands'),
};

export const getLocalizationLabels = async ({
	lang,
	whitelabelled = false,
	host = '',
}: {
	lang: string;
	whitelabelled?: boolean;
	host: string;
}) => {
	let localeStrings;
	if (whitelabelled) {
		if (lang === 'en' || !(lang in whitelabelledLangStrings)) {
			localeStrings = (await whitelabelledLangStrings['en']())['EN'](
				host,
			);
		}

		// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
		localeStrings = (await whitelabelledLangStrings[lang]())[
			// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
			langExportNameMap[lang]
		](host);
	} else {
		if (lang === 'en' || !(lang in langStrings)) {
			localeStrings = EN;
		} else {
			// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
			localeStrings = (await langStrings[lang]())[
				// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
				langExportNameMap[lang]
			];
		}
	}

	return defaultsDeep(localeStrings, EN);
};

export const getLocalizedMetaTags = (
	lang: string,
	labelKey: string,
	host: string,
) => {
	const isWhitelabelledHost = checkIfWhitelabelledHost(host);
	let whitelabelledMetaLabels: any;
	if (isWhitelabelledHost) {
		const whitelabelledBasicInfo = getWhitelabeledHostBasicInfo(host);
		whitelabelledMetaLabels = getWhitelabelledLocalizedMetaDataLabels(
			whitelabelledBasicInfo.brandName,
		);
	}

	const metaDataLabels = isWhitelabelledHost
		? { ...localizedMetaDataLabels, ...whitelabelledMetaLabels }
		: localizedMetaDataLabels;

	if (
		!lang ||
		SEO_NON_INDEXABLE_LANGUAGE_CODES.includes(lang) ||
		!metaDataLabels[lang]
	)
		lang = 'en';

	return labelKey
		.split('.')
		.reduce((prev, current) => prev && prev[current], metaDataLabels[lang]);
};

export const getLocalizedSelfCanonicalUrl = (lang: string, path: string) => {
	const langPrefix = lang && lang.toUpperCase() !== 'EN' ? `/${lang}` : ``;
	let pathLang = path;
	if (lang && pathLang.indexOf(lang) >= 0)
		pathLang = pathLang.replace(`/${lang}`, '');
	if (pathLang[pathLang.length - 1] === '/')
		pathLang = pathLang.substring(0, pathLang.length - 1);
	return `${getBaseUrl()}${langPrefix + pathLang}/`;
};

export const getLocalizedPercentage = (value: string, lang: string) => {
	const shouldFormat = LANGS_WITH_SPECIAL_PERCENTAGE_FORMATTING.includes(
		String(lang)?.toLowerCase(),
	);

	return shouldFormat ? `${value}\u00A0%` : `${value}%`;
};

export const getFirstValidLocale = (localeCodesArray: string[] = []) =>
	localeCodesArray.filter(locale =>
		ACTIVE_LANGUAGE_CODES.includes(locale),
	)[0];

export const getMicrosoftLCID = (langCode: string): number | undefined => {
	return MICROSOFT_LCID_MAP[langCode];
};

export const getLocalizedCount = (count: number, lang = 'en') => {
	const locale =
		lang in langExportNameMap
			? langExportNameMap[lang as keyof typeof langExportNameMap]
			: langExportNameMap.en;
	const formatter = new Intl.NumberFormat(locale, {
		maximumFractionDigits: 0,
		minimumFractionDigits: 0,
		useGrouping: true,
	});

	return formatter.format(count);
};

/**
 * Formats a nested object of labels by replacing placeholder patterns with values
 * from a replacements object.
 *
 * @param labels - Object containing labels/strings that may have #{placeholder} patterns
 * @param replacements - Object containing values to replace the placeholders
 * @returns New object with all placeholder patterns replaced with actual values
 *
 * Example:
 * labels = { greeting: "Hello #{name}!" }
 * replacements = { name: "John" }
 * Returns: { greeting: "Hello John!" }
 *
 * The function handles:
 * - String values: Replaces #{pattern} with corresponding replacement value
 * - Function values: Calls the function with replacements object
 * - Arrays: Recursively formats each array item
 * - Objects: Recursively formats each object property
 * - Other values: Returns as-is
 */
export const getValueFormattedLabels = (
	labels: Record<string, any>,
	replacements: Record<string, any>,
): Record<string, any> => {
	const formatValue = (value: any): any => {
		if (typeof value === 'string') {
			// Replace #{pattern} with corresponding value from replacements
			return value.replace(/#\{(\w+)\}/g, (match, pattern) =>
				pattern in replacements ? replacements[pattern] : match,
			);
		} else if (typeof value === 'function') {
			return value(replacements);
		} else if (Array.isArray(value)) {
			// Recursively format each item in array
			return value.map(item => formatValue(item));
		} else if (value && typeof value === 'object') {
			// Recursively format each property in object
			return getValueFormattedLabels(value, replacements);
		} else {
			return value;
		}
	};

	return Object.keys(labels).reduce<Record<string, any>>((acc, key) => {
		acc[key] = formatValue(labels[key]);
		return acc;
	}, {});
};
