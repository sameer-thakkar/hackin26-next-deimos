import {
	getCategory,
	isNoIndex as isNoIndexfromCategoryUtils,
} from './categoryUtils';

export const isNoIndex = pageInfo => {
	const category = getCategory(pageInfo);
	const { params } = pageInfo;
	return isNoIndexfromCategoryUtils({ category, paramLang: params.lang });
};
