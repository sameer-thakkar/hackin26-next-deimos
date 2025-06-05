import { getLocalizedMetaTags } from 'Utils/localizationUtils';
import { getPlacesToVisitSlug } from 'Utils/placesToVisit';
import {
	getCollectionCardIdsByCityCode,
	getCurrentLanguageCode,
} from 'Utils/stateUtils';
import {
	getBaseUrl,
	getSEOLanguageLabel,
	getWebPathString,
} from 'Utils/urlUtils';

import { SEO_INDEXABLE_LANGUAGE_CODES } from 'Constants/constants';

const mapStateToProps = (state: any, ownProps: any) => {
	const { cityCode } = ownProps;
	const city = state?.city?.citiesMap?.[cityCode];
	const cityDisplayName = city?.displayName;
	const languageCode = getCurrentLanguageCode(state);
	return {
		collectionIds: getCollectionCardIdsByCityCode(state, cityCode),
		cityCode,
		cityDisplayName,
		city,
		languageCode,
	};
};

const getCityDisplayName = ({ store }: any) => {
	const currentCityCode = store.getState()?.city?.currentCityCode;
	return store.getState()?.city?.citiesMap?.[currentCityCode]?.displayName;
};

const getTitle = ({ store, lang, host }: any) =>
	getLocalizedMetaTags(
		lang,
		'PLACES_TO_VISIT.TITLE',
		host,
	)(getCityDisplayName({ store }));

const getMetaDescription = ({ store, lang, host }: any) =>
	getLocalizedMetaTags(
		lang,
		'PLACES_TO_VISIT.DESCRIPTION',
		host,
	)(getCityDisplayName({ store }));

const getMetaTags = ({ params }: any) => {
	const tags = SEO_INDEXABLE_LANGUAGE_CODES.map(lang => {
		return {
			rel: 'alternate',
			hreflang: getSEOLanguageLabel(lang),
			href: `${getBaseUrl()}${
				lang.toLowerCase() !== 'en' ? `/${lang}` : ``
			}/${getPlacesToVisitSlug(lang)}-pv-${getWebPathString(
				params.city,
			)}/`,
		};
	});
	tags.push({
		rel: 'alternate',
		hreflang: 'x-default',
		href: `${getBaseUrl()}/${getPlacesToVisitSlug()}-pv-${getWebPathString(
			params.city,
		)}/`,
	});
	return tags;
};

const serverFunctions = {
	getTitle,
	getMetaTags,
	getMetaDescription,
};

export { mapStateToProps, serverFunctions };
