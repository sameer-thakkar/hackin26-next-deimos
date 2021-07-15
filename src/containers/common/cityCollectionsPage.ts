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

/* Constants */
import {
	SEO_INDEXABLE_LANGUAGE_CODES,
	SEO_META_DESC,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

const mapStateToProps = (state, ownProps) => {
	const { cityCode } = ownProps;
	const cityDisplayName = state.getIn([
		'city',
		'citiesMap',
		cityCode,
		'displayName',
	]);
	return {
		collectionIds: getCollectionCardIdsByCityCode(state, cityCode),
		cityCode,
		cityDisplayName,
	};
};

const retrieveTitle = cityDisplayName =>
	cityDisplayName
		? strings.formatString(
				strings.META_DATA.COLLECTIONS.TITLE,
				cityDisplayName,
				new Date().getFullYear()
		  )
		: 'Headout';

const getCityDisplayName = ({ store }) => {
	const currentCityCode = store.getState().getIn(['city', 'currentCityCode']);
	return store
		.getState()
		.getIn(['city', 'citiesMap', currentCityCode, 'displayName']);
};

const getTitle = ({ store }) => retrieveTitle(getCityDisplayName({ store }));

const getCanonicalUrl = ({ params: { lang = 'en' }, store }) => {
	const urlSlug = getCurrentCity(store.getState()).getIn([
		'urlSlugs',
		getApiString(lang),
	]);
	return `${getBaseUrl()}${urlSlug}`;
};

const getMetaDescription = ({ store }) =>
	strings.formatString(
		strings.META_DATA.COLLECTIONS.DESCRIPTION,
		getCityDisplayName({
			store,
		}),
	);

const getMetaTags = ({ params }) => {
	const tags = SEO_INDEXABLE_LANGUAGE_CODES.map(lang => {
		return {
			rel: 'alternate',
			hreflang: getSEOLanguageLabel(lang),
			href: `${getBaseUrl()}${
				lang.toLowerCase() !== 'en' ? `/${lang}` : ``
			}/attractions/${getWebPathString(params.city)}`,
		};
	});
	tags.push({
		rel: 'alternate',
		hreflang: 'x-default',
		href: `${getBaseUrl()}/attractions/${getWebPathString(params.city)}`,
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
