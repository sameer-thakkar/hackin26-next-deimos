import { fetchCityBlogs } from 'Services/blogs/fetchCityBlogs';
import { fetchCityCategories } from 'Services/category/fetchCityCategories';
import { fetchReviewsByCity } from 'Services/review/fetchReviewsByCity';
import type { TCitySection } from 'Zustand/slices/citySections/types';

import fetch from 'Utils/fetchWrapper';
import { getApiCDNBaseUrlV2 } from 'Utils/urlUtils';

export const cityProductFeedDataLoader = async (props: {
	section: TCitySection;
	cityCode: string;
	lang: string;
	storeLoadedData?: (data: any) => void;
}) => {
	const { section, cityCode, lang, storeLoadedData } = props;
	const { endpoint } = section;
	const url = `${getApiCDNBaseUrlV2({})}${endpoint}`;
	const promiseList: Promise<any>[] = [];
	promiseList.push(fetch(url).then(res => res.json()));
	promiseList.push(fetchCityBlogs(cityCode, lang, 'MOBILE_WEB'));
	promiseList.push(fetchCityCategories(cityCode, lang));
	promiseList.push(
		fetchReviewsByCity({
			cityCode,
			lang,
			limit: 8,
		}),
	);
	const [response, blogsResponse, categoriesResponse, reviewsResponse] =
		await Promise.all(promiseList);
	storeLoadedData?.({
		blogs: blogsResponse,
		reviews: reviewsResponse,
		products: response,
		categories: categoriesResponse,
	});
	return {
		blogs: blogsResponse,
		reviews: reviewsResponse,
		products: response,
		categories: categoriesResponse,
	};
};
