import { getCategory as getCategoryfromStateUtils } from './stateUtils';
import {
	CUSTOM_LANDING_PAGE_CATEGORIES,
} from 'Constants/constants';
import {
	burjKhalifaHtml,
	ferrariWorldHtml,
	nightSafariHtml,
	skiDubaiHtml,
} from 'Constants/customCategoryContent';
import { getApiString, getBaseUrl, getSEOLanguageLabel } from './urlUtils';
import { getWhitelistedCategoryIds } from './hostUtils';

export const isSuperCategory = ({ store, location, params }) => {
	if (location.query.filters) return false;
	const state = store.getState();
	const categoryId = getCategoryId({ location, params });
	if (categoryId) {
		// get the super category here and check if it has some conditions.
		const category = getCategoryfromStateUtils(state, categoryId);
		const { childrenIds, heroImageUrl, heading, subtext } = category;
		if (childrenIds.size > 0 && heroImageUrl && heading && subtext)
			return true;
	}
	return false;
};

export const getCategory = ({ store, location, params }) => {
	return getCategoryfromStateUtils(
		store.getState(),
		getCategoryId({ location, params }),
	);
};

export const getParams = category => {
	const { tags = [], id } = category;
	return `tags=${tags.join(',')}&categoryId=${id}`;
};

export const getApiQuery = ({ store, location, params }) => {
	// 1) tours/new-york?categoryId=21,tags=broadway,filters=1 (we assume someone came to this url with correct tags set.
	//                  once backend change is made to make catgoryId filter as priority, its irrelevant
	// 2) tours/new-york?tags=broadway,filters=1
	// 3) tours/new-york?filters=1
	// 4) category/21/slug?filters=1
	// 5) category/21/slug
	// api url is same as location.search for 1,2,3. for 4,5 we add category values for keys 'categoryId' and 'tags'

	const currentParams = location.search.substring(1);
	if (params.city || location.search.indexOf('categoryId') !== -1)
		return currentParams;
	const queryParams = getParams(getCategory({ store, location, params }));
	if (currentParams.length === 0) return queryParams;
	return `${currentParams}&${queryParams}`;
};

export const getCategoryId = ({ location, params }) => {
	return (params && params.id) || location.query.id;
};

/*
	This needs to be checked again.
	@TODO : Why are we checking category while getting city. This might have repurcussion at various places.
 */
export const getCityCode = ({ store, location, params }) => {
	const category = getCategory({ store, location, params });
	if (category) return category.get('cityCode');
	return getApiString(params.city);
};

export const getCityFromLocationObject = location => {
	return getApiString(location.query.city);
};

export const getCityAndCategoryId = ({ store, location, params }) => {
	return {
		cityCode: getCityCode({ store, location, params }),
		categoryId: getCategoryId({ location, params }),
	};
};

export const getCategoryUrl = ({
	category,
	paramLang = 'en',
	withBase = false,
	isAmp = false,
}) => {
	const { id: categoryId } = category; // ideally this should be there in every category model. but this is to support older models. like in search
	if (!category || !categoryId) return null;
	const currentLang = paramLang ? getApiString(paramLang) : 'EN';
	const entitySlug = category.getIn(['urlSlugs', currentLang]);
	const ampQueryParam = isAmp ? '?amp=1' : '';
	return `${withBase ? getBaseUrl() : ''}${entitySlug}${ampQueryParam}`;
};

export const isNoIndex = ({ category, paramLang }) => {
	if (!category) return true; // tour-list pages
	const { supportedLanguages, noIndex } = category;
	if (
		noIndex === true
	)
		return true;
	if (supportedLanguages.contains(getApiString(paramLang))) {
		return false;
	}
	return true;
};

export const getCategoryMetaTags = ({ category, isAmp = false }) => {
	if (!category) return null;
	const { supportedLanguages } = category;
	const tags = supportedLanguages
		.map(lang => {
			return {
				rel: 'alternate',
				hreflang: getSEOLanguageLabel(lang),
				href: `${getCategoryUrl({
					category,
					paramLang: lang,
					isAmp,
					withBase: true,
				})}`,
			};
		})
		.toArray();
	tags.push({
		rel: 'alternate',
		hreflang: 'x-default',
		href: getCategoryUrl({
			category,
			isAmp,
			withBase: true,
		}),
	});
	return tags;
};

export const isCustomHtmlApplicable = (categoryId, cookies, lang) =>
	lang === 'en' &&
	Object.values(CUSTOM_LANDING_PAGE_CATEGORIES).includes(categoryId);

export const isCustomHtmlExperimentApplicable = (
	categoryId,
	cookies,
	lang,
	isBot,
) => isCustomHtmlApplicable(categoryId, cookies, lang) && !isBot;

export const fetchCustomHtml = categoryId => {
	switch (categoryId) {
		case CUSTOM_LANDING_PAGE_CATEGORIES.BURJ_KHALIFA:
			return burjKhalifaHtml;
		case CUSTOM_LANDING_PAGE_CATEGORIES.FERRARI_WORLD:
			return ferrariWorldHtml;
		case CUSTOM_LANDING_PAGE_CATEGORIES.NIGHT_SAFARI:
			return nightSafariHtml;
		case CUSTOM_LANDING_PAGE_CATEGORIES.SKI_DUBAI:
			return skiDubaiHtml;
		default:
			return null;
	}
};

export const isBroadwayBTTFProduct = productId =>
	[
		4534,
		661,
		7704,
		740,
		1611,
		730,
		2548,
		8535,
		5831,
		7717,
		519,
		1293,
		4531,
		1701,
		2370,
		7706,
		512,
		508,
		4653,
		734,
		4654,
		4552,
		4473,
		507,
		517,
		5838,
		7700,
		516,
		7907,
		7707,
		8775,
		7909,
		8808,
		8776,
	].includes(productId);

export const getWhitelistedCategoryUrl = ({ host }) => {
	const whitelistedCategoryIds = getWhitelistedCategoryIds({ host });
	if (whitelistedCategoryIds) {
		return `/category/${whitelistedCategoryIds[0]}`;
	}
	return null;
};

export const showCategories = ({ host }) =>
	!getWhitelistedCategoryIds({ host });

export const getDetailedCategoryData = (categoryIds, categoryMap) => {
	if (!categoryMap) return;
	const filteredCategoryIds = categoryIds.filter(id => categoryMap.has(id));
	return filteredCategoryIds.slice(0, 5).map(id => categoryMap.get(id));
};
