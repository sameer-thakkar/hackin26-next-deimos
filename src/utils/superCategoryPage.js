import {
	getCategory,
	isNoIndex as isNoIndexfromCategoryUtils,
} from './categoryUtils';

export const isNoIndex = pageInfo => {
	const { isCityDiscoverable } = pageInfo;
	if (!isCityDiscoverable) return true;
	const category = getCategory(pageInfo);
	const { params } = pageInfo;
	return isNoIndexfromCategoryUtils({ category, paramLang: params.lang });
};
