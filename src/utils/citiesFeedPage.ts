import { getLocalizedMetaTags } from 'Utils/localizationUtils';
import { getApiString, getBaseUrl, getSEOLanguageLabel } from 'Utils/urlUtils';

import { SEO_INDEXABLE_LANGUAGE_CODES } from 'Constants/constants';

import { getDecodedUrlSlugs } from './gen';

const getCityDisplayName = ({ store }: any) => {
	const currentCityCode = store.getState()?.city?.currentCityCode;
	return store.getState()?.city?.citiesMap?.[currentCityCode]?.displayName;
};

const getTitle = ({ store, lang }: any) =>
	getLocalizedMetaTags(lang, 'CITIES_FEED.TITLE')(
		getCityDisplayName({ store }),
		new Date().getFullYear(),
	);

const getMetaDescription = ({ store, lang }: any) =>
	getLocalizedMetaTags(
		lang,
		'CITIES_FEED.DESCRIPTION',
	)(getCityDisplayName({ store }));

const getCanonicalUrl = ({ store, lang }: any) => {
	const currentCityCode = store.getState()?.city?.currentCityCode;
	const apiLang = getApiString(lang);
	return getDecodedUrlSlugs(
		store.getState()?.city?.citiesMap?.[currentCityCode]?.urlSlugs,
	)?.[apiLang];
};

const getMetaTags = ({ store }: any) => {
	const tags = SEO_INDEXABLE_LANGUAGE_CODES.map(lang => {
		return {
			rel: 'alternate',
			hreflang: getSEOLanguageLabel(lang),
			href: `${getBaseUrl()}${getCanonicalUrl({
				store,
				lang,
			})}`,
		};
	});
	tags.push({
		rel: 'alternate',
		hreflang: 'x-default',
		href: `${getBaseUrl()}${getCanonicalUrl({
			store,
			lang: 'en',
		})}`,
	});
	return tags;
};

export { getCanonicalUrl, getMetaDescription, getMetaTags, getTitle };
