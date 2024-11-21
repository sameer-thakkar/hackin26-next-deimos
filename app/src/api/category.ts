import { getApiCDNBaseUrlV2 } from 'app/src/utils/url';

import { notify } from 'Components/common/notify';

import { isServer } from 'Utils/envUtils';
import { error } from 'Utils/logUtils';

import { GLOBAL_CITY_CODE } from 'Constants/constants';

import fetch from '../utils/fetch';

import type { TCity } from './city';

export type TCategory = {
	id: number;
	name: string;
	rank: number;
	displayName: string;
	heading: string;
	metaTitle: string;
	metaDescription: string;
	noIndex: boolean;
	urlSlugs: { [key: string]: string };
	subCategories: Array<TSubCategory>;
	ratingsInfo: {
		ratingsCount: number;
		averageRating: number;
		showRatings: boolean;
	};
};

export type TSubCategory = Omit<TCategory, 'subCategories'>;

type TStarredCategoryAndSubCategory = {
	categoryId: null | number;
	subCategoryId: null | number;
	rank: number;
};

type TResponse = {
	categories: Array<TCategory>;
	starredCategoriesAndSubCategories: Array<TStarredCategoryAndSubCategory>;
	city: TCity;
};

export const fetchCategoriesByCityCode = ({
	cityCode = GLOBAL_CITY_CODE,
	languageCode = 'en',
}): Promise<TResponse> => {
	const cityCodeParam =
		cityCode && cityCode !== GLOBAL_CITY_CODE ? `city=${cityCode}` : '';
	const langParam = `&language=${languageCode}`;
	const queryParams = [cityCodeParam];
	let queryString = queryParams.filter(query => !!query).join('&');
	queryString += langParam;

	const url = `${getApiCDNBaseUrlV2()}/api/v2/category?${queryString}`;

	// const options = getBaseRequestOptions(getState());

	return fetch(url)
		.then(response => response.json())
		.then(json => json)
		.catch(err => {
			error(err);
			if (!isServer()) {
				notify.showNetworkError(err);
			}
		});
};
