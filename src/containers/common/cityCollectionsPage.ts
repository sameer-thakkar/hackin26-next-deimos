import {
	getCitiesMap as getZCitiesMap,
	getCurrentCityCode as getZCurrentCityCode,
} from 'Zustand/slices/cities/utils';

import { getLocalizedMetaTags } from 'Utils/localizationUtils';
import { getPlacesToVisitSlug } from 'Utils/placesToVisit';
import {
	getBaseUrl,
	getSEOLanguageLabel,
	getWebPathString,
} from 'Utils/urlUtils';
import { getZState } from 'Utils/zustandUtils';

import { SEO_INDEXABLE_LANGUAGE_CODES } from 'Constants/constants';

const getCityDisplayName = ({ zStore }: any) => {
	const zustandState = getZState(zStore);
	if (!zustandState) {
		return undefined;
	}
	const currentCityCode = getZCurrentCityCode(zustandState);
	return getZCitiesMap(zustandState)?.[currentCityCode || '']?.displayName;
};

const getTitle = ({ zStore, lang }: any) =>
	getLocalizedMetaTags(
		lang,
		'PLACES_TO_VISIT.TITLE',
	)(getCityDisplayName({ zStore }));

const getMetaDescription = ({ zStore, lang }: any) =>
	getLocalizedMetaTags(
		lang,
		'PLACES_TO_VISIT.DESCRIPTION',
	)(getCityDisplayName({ zStore }));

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

export { serverFunctions };
