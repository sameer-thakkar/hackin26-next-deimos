import {
	// @ts-expect-error TS(2724): '"./categoryUtils"' has no exported member named '... Remove this comment to see the full error message
	getCategory,
	isNoIndex as isNoIndexfromCategoryUtils,
} from './categoryUtils';

export const isNoIndex = (pageInfo: any) => {
	const { isCityDiscoverable } = pageInfo;
	if (!isCityDiscoverable) return true;
	const category = getCategory(pageInfo);
	const { params } = pageInfo;
	return isNoIndexfromCategoryUtils({ category, paramLang: params.lang });
};
