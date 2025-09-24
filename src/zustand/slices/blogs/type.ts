import type { TBlog } from 'Zustand/entityTypes/blog';

export type TBlogsState = {
	blogs: {
		[cityCode: string]: TBlog[];
	};
};

export type TBlogsActions = {
	addBlogs: (cityCode: string, blogs: TBlog[]) => void;
};

export type TBlogsSlice = TBlogsState & TBlogsActions;
