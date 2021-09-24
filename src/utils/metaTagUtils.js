/* Constants */
import {
	SEO_INDEXABLE_LANGUAGE_CODES,
} from 'Constants/constants';

/* Utils */
import {
	getBaseUrl,
	getSEOLanguageLabel,
	getWebPathString,
} from 'Utils/urlUtils';

export const getHrefLangTags=(path) => {
	const tags = SEO_INDEXABLE_LANGUAGE_CODES.map(lang => {
		return {
			rel: 'alternate',
			hreflang: getSEOLanguageLabel(lang),
			href: `${getBaseUrl()}${lang.toLowerCase() !== 'en' ? `/${lang}` : ``
				}${path}`,
		};
	});
	tags.push({
		rel: 'alternate',
		hreflang: 'x-default',
		href: `${getBaseUrl()}${path}`,
	});
	return tags;
};

export const getPaginatedPageAmpUrl = ({ search, href }) =>
	search == '' ? `${href}?amp=1` : '';
