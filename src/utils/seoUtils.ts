import { getApiString, getBaseUrl, getSEOLanguageLabel } from 'Utils/urlUtils';

import {
	SEO_INDEXABLE_LANGUAGE_CODES,
	SEO_NON_INDEXABLE_LANGUAGE_CODES,
} from 'Constants/constants';

export const isNoIndex = ({
	isCityNoIndex = false,
	overrideNoIndexForOldQueryParams = false,
	supportedLanguages,
	lang = 'en',
	noIndexTag = false,
}: {
	isCityNoIndex?: boolean;
	overrideNoIndexForOldQueryParams?: boolean;
	supportedLanguages?: string[];
	lang?: string;
	noIndexTag?: boolean;
}) => {
	if (
		supportedLanguages &&
		!supportedLanguages?.includes(lang?.toUpperCase?.() || 'EN')
	) {
		return true;
	}

	return isCityNoIndex || noIndexTag || overrideNoIndexForOldQueryParams;
};

export const getLangAlternateTags = ({
	urlSlugs,
	lang,
	queryParamsString,
	supportedLanguages = SEO_INDEXABLE_LANGUAGE_CODES,
}: any) => {
	let tags = [];

	// Show alt-lang, only if there's atleast one non english supported language.
	if (supportedLanguages.includes(lang) && supportedLanguages?.length > 1) {
		supportedLanguages
			.filter(
				(lang: string) =>
					!SEO_NON_INDEXABLE_LANGUAGE_CODES.includes(lang),
			)
			.forEach((lang: any) => {
				tags.push({
					rel: 'alternate',
					hreflang: getSEOLanguageLabel(lang),
					href: `${getBaseUrl()}${
						urlSlugs?.[getApiString(lang) || 'EN']
					}${queryParamsString ? '?' + queryParamsString : ''}`,
				});
			});
		tags.push({
			rel: 'alternate',
			hreflang: 'x-default',
			href: `${getBaseUrl()}${urlSlugs?.['EN']}${
				queryParamsString ? '?' + queryParamsString : ''
			}`,
		});
	}
	return tags;
};
