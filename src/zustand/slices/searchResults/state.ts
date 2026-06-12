import type { TStateCreator } from 'Zustand/type';

import type { TSearchResultsState } from './types';

export const searchResultsStoreState: TStateCreator<
	TSearchResultsState
> = () => ({
	searchProductCards: { items: [], isLoaded: false, isLoading: false },
	searchWorldwideProductCards: {
		items: [],
		isLoaded: false,
		isLoading: false,
	},
	searchCollectionCards: { items: [], isLoaded: false, isLoading: false },
	searchProductCardFilters: {
		cities: [],
		subcategories: [],
		isLoaded: false,
		isLoading: false,
	},
	searchMode: null,
});
