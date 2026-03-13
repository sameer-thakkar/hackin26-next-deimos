import { generateCityBlogKey } from 'Zustand/slices/blogs';
import type { TStoreState } from 'Zustand/type';

import { getProductFeedSortKey } from 'Utils/productUtils';
import { getCurrentCityCode } from 'Utils/stateUtils';

import { SORT_TYPE } from 'Constants/constants';

export const CityProductFeedDataStoreHelper = {
	storeLoadedData: (data: any, props?: any) => {
		const { products, blogs, reviews, categories } = data;
		const {
			addProductList,
			addBlogs,
			addReviewList,
			addCategoryList,
			currentCityCode,
		} = props ?? {};
		const { result: productResult } = products;
		const { productCards } = productResult;
		const { items } = productCards;
		const paramKey = getProductFeedSortKey({
			sortType: SORT_TYPE.POPULARITY,
			ids: [],
		});
		addProductList(paramKey, items);
		const { result: blogsResult } = blogs;
		const { blogs: blogsItems } = blogsResult;
		const blogListKey = generateCityBlogKey(currentCityCode);
		addBlogs(blogListKey, blogsItems);
		const { result: reviewsResult } = reviews;
		const { reviews: reviewList } = reviewsResult;
		const { items: reviewItems } = reviewList;
		addReviewList(currentCityCode, reviewItems);
		const { categories: categoryList } = categories;
		addCategoryList(currentCityCode, categoryList);
	},
	rStoreLoadedDataPropsSelector: (state: any) => {
		const currentCityCode = getCurrentCityCode(state);
		return {
			currentCityCode,
		};
	},
	zStoreLoadedDataPropsSelector: (state: TStoreState) => {
		const { addProductList, addBlogs, addReviewList, addCategoryList } =
			state;
		return {
			addProductList,
			addBlogs,
			addReviewList,
			addCategoryList,
		};
	},
};
