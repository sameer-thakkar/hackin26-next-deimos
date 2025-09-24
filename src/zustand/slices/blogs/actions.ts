import type { TBlog } from 'Zustand/entityTypes/blog';
import type { TStateCreator } from 'Zustand/type';

import type { TBlogsActions } from './type';

export const blogsActions: TStateCreator<TBlogsActions> = set => {
	return {
		addBlogs: (cityCode: string, blogs: TBlog[]) => {
			set(state => {
				state.blogs[cityCode] = blogs;
			});
		},
	};
};
