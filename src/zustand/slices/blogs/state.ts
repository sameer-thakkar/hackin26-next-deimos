import type { TStateCreator } from 'Zustand/type';

import type { TBlogsSliceState } from './types';

export const blogsStoreState: TStateCreator<TBlogsSliceState> = () => ({
	blogs: {},
	blogsDataLoaded: {},
});
