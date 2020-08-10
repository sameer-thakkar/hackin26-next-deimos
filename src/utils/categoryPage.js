import List from 'immutable';
import { strings } from 'Constants/strings';
import {
	getCityCode,
	getCategoryId,
	getCategory as getCategoryfromCategoryUtils,
	getCategoryUrl,
	isNoIndex as isNoIndexfromCategoryUtils,
	getCategoryMetaTags,
} from './categoryUtils';
import { getBaseUrl, getWebPathString } from './urlUtils';
import {
	getCity,
	getSuperCategoryIdsByCityCode,
	getCategory as getCategoryfromStateUtils,
} from './stateUtils';

// To be called from server end
const getTitle = ({ store, params, location }) => {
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

const getAmpUrl = pageInfo => {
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

const isNoIndex = pageInfo => {
	const category = getCategoryfromCategoryUtils(pageInfo);
	const { params } = pageInfo;
	return isNoIndexfromCategoryUtils({ category, paramLang: params.lang });
};

const getCanonicalUrl = ({ store, params, location }) => {
	const { lang: paramLang } = params;
	const categoryId = getCategoryId({ location, params });
	if (!categoryId)
		return `${getBaseUrl()}/cities/${getWebPathString(params.city)}`;
	const category = getCategoryfromCategoryUtils({ store, location, params });
	const canonicalUrl = category.get('canonicalUrl');
	if (canonicalUrl) {
		return `${getBaseUrl()}${canonicalUrl}`;
	}
	const { urlSlug } = category; // ideally this should be there in every category model. but this is to support older models. like in search
	const langPrefix =
		paramLang && paramLang.toUpperCase() !== 'EN' ? `/${paramLang}` : '';
	return `${getBaseUrl()}${langPrefix}/category/${category.get('id')}${
		urlSlug ? '/' : ''
	}${urlSlug || ''}`;
};

const getMetaDescription = ({ store, params, location }) => {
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

const getMetaTags = pageInfo =>
	getCategoryMetaTags({
		category: getCategoryfromCategoryUtils(pageInfo),
		isAmp: false,
	});

export {
	getTitle,
	getAmpUrl,
	getCanonicalUrl,
	getMetaDescription,
	getMetaTags,
	isNoIndex,
};
