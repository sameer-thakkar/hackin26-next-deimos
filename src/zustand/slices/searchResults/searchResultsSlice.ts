import type { TStateCreator } from 'Zustand/type';

import { searchResultsStoreActions } from './actions';
import { searchResultsStoreLoaders } from './loaders';
import { searchResultsStoreState } from './state';
import type { TSearchResultsSlice } from './types';

export const searchResultsSlice: TStateCreator<TSearchResultsSlice> = (
	set,
	get,
	store,
) => ({
	...searchResultsStoreState(set, get, store),
	...searchResultsStoreActions(set, get, store),
	...searchResultsStoreLoaders(set, get, store),
});
