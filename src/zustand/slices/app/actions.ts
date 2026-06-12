import type { TStateCreator } from 'Zustand/type';

import type { TAppSliceActions } from './types';

export const appStoreActions: TStateCreator<TAppSliceActions> = set => ({
	setSearchPrefillQuery: (query: string | null) => {
		set(state => {
			state.searchPrefillQuery = query;
		});
	},
});
