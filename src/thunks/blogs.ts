import { notify } from 'Components/common/notify';

import fetch from 'Utils/fetchWrapper';
import { isBlogSupportedLang } from 'Utils/gen';
import { error } from 'Utils/logUtils';
import { getCurrentLanguageCode } from 'Utils/stateUtils';
import { addQueryParamsToUrl, getApiCDNBaseUrl } from 'Utils/urlUtils';

import { receiveBlogPosts, requestBlogPosts } from 'Actions/blogs';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';

interface TFetchBlogPostsTypes {
	categoryId?: string;
	subCategoryId?: string;
	city?: string;
	collectionId?: string;
	offset?: number;
	limit?: number;
}

export const fetchBlogPosts =
	({
		categoryId,
		subCategoryId,
		city,
		collectionId,
		offset = 0,
		limit = 8,
	}: TFetchBlogPostsTypes) =>
	// @ts-expect-error TS(7006): Parameter 'dispatch' implicitly has an 'any' type.
	(dispatch, getState): Promise<any> => {
		/* Currently our blogs supports only english, 
		that's why we would keep these sections limited to `en` only */
		const currentLanguage = getCurrentLanguageCode(getState());
		// @ts-expect-error TS(2322): Type 'undefined' is not assignable to type 'Promis... Remove this comment to see the full error message
		if (!isBlogSupportedLang(currentLanguage)) return;

		const params = {
			limit,
			offset,
			...(city && { city }),
			...(categoryId && !subCategoryId && { categoryId }),
			...(subCategoryId && { subCategoryId }),
			...(collectionId && { collectionId }),
		};
		const url = addQueryParamsToUrl(
			`${getApiCDNBaseUrl({
				state: getState(),
			})}/api/v1/blog/posts`,
			params,
		);

		if (!url) return Promise.resolve();

		dispatch(
			requestBlogPosts({ categoryId, subCategoryId, city, collectionId }),
		);

		return fetch(url)
			.then(response => response.json())
			.then(json =>
				dispatch(
					receiveBlogPosts({
						categoryId,
						subCategoryId,
						city,
						collectionId,
						data: { ...json },
					}),
				),
			)
			.catch(err => {
				dispatch(setAPIServerAPIStatus(url, err.status));
				error(err);
				notify.showNetworkError(err);
			});
	};
