import type { TBlog } from 'Zustand/entityTypes/blog';

export type TBlogsSliceState = {
	blogs: {
		[key: string]: TBlog[];
	};
	blogsDataLoaded: Record<string, boolean>;
};

export type TBlogsSliceActions = {
	addBlogs: (key: string, blogs: TBlog[]) => void;
	setBlogsDataLoaded: (key: string, loaded: boolean) => void;
};

export type TBlogsLoaders = {
	loadBlogsByCollection: (params: {
		collectionId: string;
		language: string;
		limit?: number;
		offset?: number;
	}) => Promise<any>;
	loadBlogsByCity: (params: {
		cityCode: string;
		language: string;
		limit?: number;
		offset?: number;
	}) => Promise<any>;
	loadBlogsByCategory: (params: {
		cityCode: string;
		categoryId: string;
		language: string;
		limit?: number;
		offset?: number;
	}) => Promise<any>;
	loadBlogsBySubCategory: (params: {
		cityCode: string;
		subCategoryId: string;
		language: string;
		limit?: number;
		offset?: number;
	}) => Promise<any>;
};

export type TBlogsSlice = TBlogsSliceState & TBlogsSliceActions & TBlogsLoaders;
