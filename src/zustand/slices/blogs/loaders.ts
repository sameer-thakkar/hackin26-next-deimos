import { fetchBlogsByEntity } from 'Services/blogs/fetchBlogsByEntity';
import type { TStateCreator } from 'Zustand/type';

import type { TBlogPostType } from 'Components/common/blogsSection/interface';

import type { TBlogsLoaders } from './types';
import {
	generateCategoryBlogKey,
	generateCityBlogKey,
	generateCollectionBlogKey,
	generateSubCategoryBlogKey,
} from './utils';

export const blogsStoreLoaders: TStateCreator<TBlogsLoaders> = (_, get) => ({
	loadBlogsByCollection: async ({
		collectionId,
		language,
		limit,
		offset,
	}) => {
		try {
			const data = await fetchBlogsByEntity({
				collectionId,
				language,
				limit,
				offset,
			});

			const { posts } = data ?? {};

			const { addBlogs, setBlogsDataLoaded } = get();

			if (posts && Array.isArray(posts)) {
				// Transform posts to TBlog format
				const blogs = (posts as TBlogPostType[])
					.filter(post => post.url && post.title)
					.map(post => ({
						image: {
							url: post.imageUrl || '',
							alt: post.title || '',
						},
						url: post.url,
						title: post.title,
						subtext: post.summary || '',
					}));

				const blogListKey = generateCollectionBlogKey(collectionId);
				addBlogs(blogListKey, blogs);
			}

			setBlogsDataLoaded(collectionId, true);
			return data;
		} catch (err) {
			const { setBlogsDataLoaded } = get();
			setBlogsDataLoaded(collectionId, true);
			throw err;
		}
	},
	loadBlogsByCity: async ({ cityCode, language, limit, offset }) => {
		const data = await fetchBlogsByEntity({
			city: cityCode,
			language,
			limit,
			offset,
		});

		const { result } = data ?? {};
		const { posts } = result ?? {};

		const { addBlogs } = get();

		if (posts && Array.isArray(posts)) {
			// Transform posts to TBlog format
			const blogs = (posts as TBlogPostType[])
				.filter(post => post.url && post.title)
				.map(post => ({
					image: {
						url: post.imageUrl || '',
						alt: post.title || '',
					},
					url: post.url,
					title: post.title,
					subtext: post.summary || '',
				}));

			const blogListKey = generateCityBlogKey(cityCode);
			addBlogs(blogListKey, blogs);
		}

		return data;
	},
	loadBlogsByCategory: async ({
		cityCode,
		categoryId,
		language,
		limit,
		offset,
	}) => {
		const data = await fetchBlogsByEntity({
			city: cityCode,
			categoryId,
			language,
			limit,
			offset,
		});

		const { result } = data ?? {};
		const { posts } = result ?? {};

		const { addBlogs } = get();

		if (posts && Array.isArray(posts)) {
			// Transform posts to TBlog format
			const blogs = (posts as TBlogPostType[])
				.filter(post => post.url && post.title)
				.map(post => ({
					image: {
						url: post.imageUrl || '',
						alt: post.title || '',
					},
					url: post.url,
					title: post.title,
					subtext: post.summary || '',
				}));

			const blogListKey = generateCategoryBlogKey(
				cityCode,
				Number(categoryId),
			);
			addBlogs(blogListKey, blogs);
		}

		return data;
	},
	loadBlogsBySubCategory: async ({
		cityCode,
		subCategoryId,
		language,
		limit,
		offset,
	}) => {
		const data = await fetchBlogsByEntity({
			city: cityCode,
			subCategoryId,
			language,
			limit,
			offset,
		});

		const { result } = data ?? {};
		const { posts } = result ?? {};

		const { addBlogs } = get();

		if (posts && Array.isArray(posts)) {
			// Transform posts to TBlog format
			const blogs = (posts as TBlogPostType[])
				.filter(post => post.url && post.title)
				.map(post => ({
					image: {
						url: post.imageUrl || '',
						alt: post.title || '',
					},
					url: post.url,
					title: post.title,
					subtext: post.summary || '',
				}));

			const blogListKey = generateSubCategoryBlogKey(
				cityCode,
				Number(subCategoryId),
			);
			addBlogs(blogListKey, blogs);
		}

		return data;
	},
});
