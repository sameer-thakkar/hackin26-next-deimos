/* Utilities */
import { getApiString, getBaseUrl, getSEOLanguageLabel } from 'Utils/urlUtils';
import { getLocalizedMetaTags } from 'Utils/localizationUtils';

/* Constants */
import { SEO_INDEXABLE_LANGUAGE_CODES } from 'Constants/constants';


const getCityDisplayName = ({ store }) => {
	const currentCityCode = store.getState().getIn(['city', 'currentCityCode']);
	return store
		.getState()
		.getIn(['city', 'citiesMap', currentCityCode, 'displayName']);
};

const getTitle = ({ store, lang }) =>
	getLocalizedMetaTags(lang, 'CITIES_FEED.TITLE')(
		getCityDisplayName({ store }),
		new Date().getFullYear()
	);

const getMetaDescription = ({ store, lang }) =>
	getLocalizedMetaTags(lang, 'CITIES_FEED.DESCRIPTION')(
		getCityDisplayName({ store })
	);

const getCanonicalUrl = ({ store, lang }) => {
	const currentCityCode = store.getState().getIn(['city', 'currentCityCode']);
	const apiLang = getApiString(lang);
	return store
		.getState()
		.getIn(['city', 'citiesMap', currentCityCode, 'urlSlugs', apiLang]);
};


const getMetaTags = ({ store }) => {
	const tags = SEO_INDEXABLE_LANGUAGE_CODES.map(lang => {
		return {
			rel: 'alternate',
			hreflang: getSEOLanguageLabel(lang),
			href: `${getBaseUrl()}${getCanonicalUrl({
				store,
				params: { lang }
			})}`
		};
	});
	tags.push({
		rel: 'alternate',
		hreflang: 'x-default',
		href: `${getBaseUrl()}${getCanonicalUrl({
			store,
			params: { lang: 'en' }
		})}`
	});
	return tags;
};

export { getTitle, getMetaDescription, getCanonicalUrl, getMetaTags };
