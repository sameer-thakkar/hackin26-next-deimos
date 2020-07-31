import CategoryUtils from './categoryUtils';

export const isNoIndex = pageInfo => {
	const category = CategoryUtils.getCategory(pageInfo);
	const { params } = pageInfo;
	return CategoryUtils.isNoIndex({ category, paramLang: params.lang });
};
