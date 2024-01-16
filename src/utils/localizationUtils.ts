import defaultsDeep from 'lodash/defaultsDeep';

import dayjs from 'Utils/dayjsUtil';
import { getBaseUrl } from 'Utils/urlUtils';

import {
	ACTIVE_LANGUAGE_CODES,
	COOKIE,
	LANGS_WITH_SPECIAL_PERCENTAGE_FORMATTING,
	MICROSOFT_LCID_MAP,
	SEO_NON_INDEXABLE_LANGUAGE_CODES,
} from 'Constants/constants';

import { localizedMetaDataLabels } from 'Static/json/localisedMetaData';
import { EN } from 'Static/labels/english';

const dayjsLocaleImportMappings = {
	fr: () => import('dayjs/locale/fr'),
	es: () => import('dayjs/locale/es'),
	de: () => import('dayjs/locale/de'),
	it: () => import('dayjs/locale/it'),
	pt: () => import('dayjs/locale/pt'),
	nl: () => import('dayjs/locale/nl'),
	ja: () => import('dayjs/locale/ja'),
	ko: () => import('dayjs/locale/ko'),
	'zh-cn': () => import('dayjs/locale/zh-cn'),
	'zh-tw': () => import('dayjs/locale/zh-tw'),
	ar: () => import('dayjs/locale/ar'),
	pl: () => import('dayjs/locale/pl'),
	id: () => import('dayjs/locale/id'),
};

export const initGlobalLocale = async ({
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

	if (localeCode !== 'en') {
		await dayjsLocaleImportMappings[
			localeCode as keyof typeof dayjsLocaleImportMappings
		]();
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
};

export const getLocalizationLabels = async ({ lang }: { lang: string }) => {
	if (lang === 'en' || !(lang in langStrings)) {
		return EN;
	}
	// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
	const localeStrings = (await langStrings[lang]())[langExportNameMap[lang]];
	return defaultsDeep(localeStrings, EN);
};

export const getLocalizedMetaTags = (lang: string, labelKey: string) => {
	if (
		!lang ||
		SEO_NON_INDEXABLE_LANGUAGE_CODES.includes(lang) ||
		// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
		!localizedMetaDataLabels[lang]
	)
		lang = 'en';
	return labelKey.split('.').reduce(
		(prev, current) => prev && prev[current],
		// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
		localizedMetaDataLabels[lang],
	);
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
