import type { TStateCreator } from 'Zustand/type';

import { blogsActions } from './actions';
import { blogsState } from './state';
import type { TBlogsSlice } from './type';

/**
 * Blogs slice for Zustand store that manages blogs state and actions.
 * Stores the blogs by cityCode.
 */
export const blogsSlice: TStateCreator<TBlogsSlice> = (set, get, store) => ({
	...blogsState(set, get, store),
	...blogsActions(set, get, store),
});
