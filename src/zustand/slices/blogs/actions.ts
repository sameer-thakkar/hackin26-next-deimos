import type { TBlog } from 'Zustand/entityTypes/blog';
import type { TStateCreator } from 'Zustand/type';

import type { TBlogsSliceActions } from './types';

export const blogsStoreActions: TStateCreator<TBlogsSliceActions> = set => ({
	addBlogs: (key: string, blogs: TBlog[]) => {
		set(state => {
			state.blogs[key] = blogs;
		});
	},
	setBlogsDataLoaded: (key: string, loaded: boolean) =>
		set(state => {
			state.blogsDataLoaded[key] = loaded;
		}),
});
