/* Utils */
import {
	getApiString,
	getBaseUrl,
	getSEOLanguageLabel,
	getWebPathString,
} from 'Utils/urlUtils';
import {
	getCollectionCardIdsByCityCode,
	getCurrentCity,
} from 'Utils/stateUtils';
import { getLocalizedMetaTags } from 'Utils/localizationUtils';

/* Constants */
import { SEO_INDEXABLE_LANGUAGE_CODES } from 'Constants/constants';

const mapStateToProps = (state, ownProps) => {
	const { cityCode } = ownProps;
	const city = state?.city?.citiesMap?.[cityCode];
	const cityDisplayName = city?.displayName;
	return {
		collectionIds: getCollectionCardIdsByCityCode(state, cityCode),
		cityCode,
		cityDisplayName,
		city,
	};
};

const getCityDisplayName = ({ store }) => {
	const currentCityCode = store.getState()?.city?.currentCityCode;
	return store.getState()?.city?.citiesMap?.[currentCityCode]?.displayName;
};

const getTitle = ({ store, lang }) =>
	getLocalizedMetaTags(lang, 'COLLECTIONS.TITLE')(
		getCityDisplayName({ store }),
		new Date().getFullYear(),
	);

const getCanonicalUrl = ({ lang = 'en', store }) => {
	const urlSlug = getCurrentCity(store.getState())?.urlSlugs?.[
		getApiString(lang)
	];
	return `${getBaseUrl()}${urlSlug}`;
};

const getMetaDescription = ({ store, lang }) =>
	getLocalizedMetaTags(
		lang,
		'COLLECTIONS.DESCRIPTION',
	)(getCityDisplayName({ store }));

const getMetaTags = ({ params }) => {
	const tags = SEO_INDEXABLE_LANGUAGE_CODES.map(lang => {
		return {
			rel: 'alternate',
			hreflang: getSEOLanguageLabel(lang),
			href: `${getBaseUrl()}${
				lang.toLowerCase() !== 'en' ? `/${lang}` : ``
			}/attractions/${getWebPathString(params.city)}/`,
		};
	});
	tags.push({
		rel: 'alternate',
		hreflang: 'x-default',
		href: `${getBaseUrl()}/attractions/${getWebPathString(params.city)}/`,
	});
	return tags;
};

const serverFunctions = {
	getTitle,
	getCanonicalUrl,
	getMetaTags,
	getMetaDescription,
};

export { serverFunctions, mapStateToProps };
