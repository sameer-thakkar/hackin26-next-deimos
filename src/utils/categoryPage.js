import List from 'immutable';
import { strings } from 'Constants/strings';
import {
	getCategory as getCategoryfromCategoryUtils,
	getCategoryId,
	getCategoryMetaTags,
	getCategoryUrl,
	getCityCode,
	isNoIndex as isNoIndexfromCategoryUtils,
} from './categoryUtils';
import { getApiString, getBaseUrl } from './urlUtils';
import {
	getCategory as getCategoryfromStateUtils,
	getCity,
	getSuperCategoryIdsByCityCode,
} from './stateUtils';

// To be called from server end
export const getTitle = ({ store, params, location }) => {
	const { lang = 'en' } = params;
	const cityCode = getCityCode({ store, location, params });
	const cityDisplayName = getCity(store.getState(), cityCode).get(
		'displayName',
	);

	let title = `Things to do in ${cityDisplayName} | ${strings.SIGHTSEEING}, ${strings.TOURS} & ${strings.TICKETS} on Headout`;
	if (title.length > 69)
		title = `Things to do in ${cityDisplayName} | ${strings.TOURS} & ${strings.TICKETS} on Headout`;

	const categoryId = getCategoryId({ location, params });
	if (categoryId) {
		const category = getCategoryfromCategoryUtils({
			store,
			location,
			params,
		});
		if (category) {
			const {
				displayName,
				language: categoryLang,
				title: categoryTitle,
			} = category;
			title = `${category.get('displayName')} - ${strings.BEST_PRICE} ${
				strings.TICKETS
			}, ${strings.TOURS} and ${
				strings.REVIEWS
			} - ${cityDisplayName} | Headout`;
			if (title.length > 69)
				title = `${displayName} - ${strings.TICKETS}, ${strings.TOURS} and ${strings.REVIEWS} - ${cityDisplayName} | Headout`;
			if (title.length > 69)
				title = `${displayName} - ${strings.TICKETS} & ${strings.TOURS} - ${cityDisplayName} | Headout`;
			if (
				categoryLang.toUpperCase() === lang.toUpperCase() &&
				categoryTitle
			)
				title = categoryTitle;
		}
	}

	return title;
};

export const getAmpUrl = pageInfo => {
	const category = getCategoryfromCategoryUtils(pageInfo);
	if (!category) return null;
	const { params } = pageInfo;
	return getCategoryUrl({
		category,
		paramLang: params.lang,
		withBase: true,
		isAmp: true,
	});
};

export const isNoIndex = pageInfo => {
	const category = getCategoryfromCategoryUtils(pageInfo);
	const { params } = pageInfo;
	return isNoIndexfromCategoryUtils({ category, paramLang: params.lang });
};

export const getCanonicalUrl = ({ store, params, location }) => {
	const { lang: paramLang = 'en' } = params;
	const categoryId = getCategoryId({ location, params });

	if (!categoryId) {
		const city = getCity(store.getState(), getApiString(params.city));
		const cityUrl = city.getIn(['urlSlugs', getApiString(paramLang)]);
		return `${getBaseUrl()}${cityUrl}`;
	}

	const category = getCategoryfromCategoryUtils({ store, location, params });
	const canonicalUrl = category.getIn(['urlSlugs', getApiString(paramLang)]);
	if (canonicalUrl) {
		return `${getBaseUrl()}${canonicalUrl}`;
	}
	const { urlSlugs } = category; // ideally this should be there in every category model. but this is to support older models. like in search
	const apiLang = paramLang.toUpperCase().replace(/-/g, '_');
	const urlSlug = urlSlugs.getIn([apiLang]);
	return urlSlug;
};

export const getMetaDescription = ({ store, params, location }) => {
	const cityCode = getCityCode({ store, location, params });
	const cityDisplayName = getCity(store.getState(), cityCode).get(
		'displayName',
	);
	const superCategoryIds =
		getSuperCategoryIdsByCityCode(store.getState(), cityCode) || new List();
	const superCategoryNames = superCategoryIds
		.map(x => getCategoryfromStateUtils(store.getState(), x) || null)
		.filter(x => x)
		.map(x => x.get('displayName'))
		.toJS();
	const categoriesString =
		superCategoryNames.length > 4
			? `${superCategoryNames.splice(0, 4).join(', ')} and more`
			: superCategoryNames.join(', ');

	let desc = `Discover the best things to do in ${cityDisplayName}. Book tickets & tours to ${categoriesString}. Best price guaranteed.`;
	if (desc.length > 160)
		desc = `Discover the best things to do in ${cityDisplayName}. Book tickets & tours to ${categoriesString}. Best price guaranteed.`;

	const categoryId = getCategoryId({ location, params });
	if (categoryId) {
		const category = getCategoryfromCategoryUtils({
			store,
			location,
			params,
		});
		if (category) {
			desc = `Book your ${category.get(
				'displayName',
			)} tickets & tours online to save time and money. Find ${category.get(
				'displayName',
			)} information, timings, reviews and photos here.`;
		}

		if (category.get('metaDescription')) {
			desc = category.get('metaDescription');
		}
	}

	return desc;
};

export const getMetaTags = pageInfo =>
	getCategoryMetaTags({
		category: getCategoryfromCategoryUtils(pageInfo),
		isAmp: pageInfo.isAmp,
	});
