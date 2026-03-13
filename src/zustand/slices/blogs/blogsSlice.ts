import type { TStateCreator } from 'Zustand/type';

import { blogsStoreActions } from './actions';
import { blogsStoreLoaders } from './loaders';
import { blogsStoreState } from './state';
import type { TBlogsSlice } from './types';

/**
 * Blogs slice for Zustand store that manages blogs state and actions.
 * Stores the blogs by id (URL).
 */
export const blogsSlice: TStateCreator<TBlogsSlice> = (set, get, store) => ({
	...blogsStoreState(set, get, store),
	...blogsStoreActions(set, get, store),
	...blogsStoreLoaders(set, get, store),
});
