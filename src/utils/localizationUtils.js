import moment from 'moment';
import defaultsDeep from 'lodash/defaultsDeep';
import 'moment/locale/fr';
import 'moment/locale/es';
import 'moment/locale/de';
import 'moment/locale/it';
import 'moment/locale/pt';
import 'moment/locale/nl';
import 'moment/locale/ja';
import 'moment/locale/ko';
import 'moment/locale/zh-cn';
import 'moment/locale/zh-tw';
import 'moment/locale/ar';
import {
	ACTIVE_LANGUAGE_CODES,
	COOKIE,
	LANGS_WITH_SPECIAL_PERCENTAGE_FORMATTING,
	SEO_NON_INDEXABLE_LANGUAGE_CODES,
} from 'Constants/constants';
import { EN } from 'Static/labels/english';
import { localizedMetaDataLabels } from 'Static/json/localisedMetaData';
import { getBaseUrl } from 'Utils/urlUtils';

export const initGlobalLocale = ({ lang, cookies }) => {
	let localeCode = lang || cookies[COOKIE.CONTENT_LANG];
	if (!localeCode) {
		return;
	}
	// Moment does not recognize zh-hans & zh-hant as locale codes
	if (localeCode === 'zh-hans') {
		localeCode = 'zh-cn';
	} else if (localeCode === 'zh-hant') {
		localeCode = 'zh-tw';
	}
	// Set language from moment JS
	moment.locale(localeCode);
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
};

export const getLocalizationLabels = async ({ lang }) => {
	if (lang === 'en' || !(lang in langStrings)) {
		return EN;
	}
	const localeStrings = (await langStrings[lang]())[langExportNameMap[lang]];
	return defaultsDeep(localeStrings, EN);
};

export const getLocalizedMetaTags = (lang, labelKey) => {
	if (
		!lang ||
		SEO_NON_INDEXABLE_LANGUAGE_CODES.includes(lang) ||
		!localizedMetaDataLabels[lang]
	)
		lang = 'en';
	return labelKey
		.split('.')
		.reduce(
			(prev, current) => prev && prev[current],
			localizedMetaDataLabels[lang],
		);
};

export const getLocalizedSelfCanonicalUrl = (lang, path) => {
	const langPrefix = lang && lang.toUpperCase() !== 'EN' ? `/${lang}` : ``;
	let pathLang = path;
	if (lang && pathLang.indexOf(lang) >= 0)
		pathLang = pathLang.replace(`/${lang}`, '');
	if (pathLang[pathLang.length - 1] === '/')
		pathLang = pathLang.substring(0, pathLang.length - 1);
	return `${getBaseUrl()}${langPrefix + pathLang}/`;
};

export const getLocalizedPercentage = (value, lang) => {
	const shouldFormat = LANGS_WITH_SPECIAL_PERCENTAGE_FORMATTING.includes(
		String(lang)?.toLowerCase(),
	);

	return shouldFormat ? `${value}\u00A0%` : `${value}%`;
};

export const getFirstValidLocale = (localeCodesArray = []) =>
	localeCodesArray.filter(locale =>
		ACTIVE_LANGUAGE_CODES.includes(locale),
	)[0];
