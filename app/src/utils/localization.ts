import defaultsDeep from 'lodash/defaultsDeep';

import { EN } from 'Static/labels/english';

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

export const getDictionary = async ({
	lang,
}: {
	lang: string;
}): Promise<typeof EN> => {
	if (lang === 'en' || !(lang in langStrings)) {
		return EN;
	}
	// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
	const localeStrings = (await langStrings[lang]())[langExportNameMap[lang]];
	return defaultsDeep(localeStrings, EN);
};
