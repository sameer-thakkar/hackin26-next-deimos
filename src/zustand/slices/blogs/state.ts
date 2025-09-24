import type { TStateCreator } from 'Zustand/type';

import type { TBlogsState } from './type';

export const blogsState: TStateCreator<TBlogsState> = () => {
	return {
		blogs: {},
	};
};
