import fetch from 'Utils/fetchWrapper';
import { isBlogSupportedLang } from 'Utils/gen';
import { addQueryParamsToUrl, getApiCDNBaseUrlV2 } from 'Utils/urlUtils';

type TParams = {
	categoryId?: string;
	subCategoryId?: string;
	city?: string;
	collectionId?: string;
	offset?: number;
	limit?: number;
	language: string;
};

export const fetchBlogsByEntity = async ({
	categoryId,
	subCategoryId,
	city,
	collectionId,
	offset = 0,
	limit = 8,
	language,
}: TParams) => {
	/* Currently our blogs supports only english,
	   that's why we would keep these sections limited to `en` only */
	if (!isBlogSupportedLang(language)) {
		return null;
	}

	const baseUrl = `${getApiCDNBaseUrlV2({})}/api/v1/blog/posts/`;

	const params = {
		limit,
		offset,
		...(city && { city }),
		...(categoryId && !subCategoryId && { categoryId }),
		...(subCategoryId && { subCategoryId }),
		...(collectionId && { collectionId }),
	};

	const url = addQueryParamsToUrl(baseUrl, params);

	const response = await fetch(url);
	const data = await response.json();

	return data;
};
