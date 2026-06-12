import type { TCollection } from 'Zustand/entityTypes/collection';
import type { TProduct } from 'Zustand/entityTypes/product';
import type {
	TSearchFilterItem,
	TSearchMode,
} from 'Zustand/slices/searchResults';

export type TFilterSelections = {
	selectedCityCodes: string[];
	selectedSubcategoryIds: string[];
};

export type TUseSearchParams = {
	query: string;
	contextCityCode?: string;
};

export type TUseSearchReturn = {
	// Zone 1 — primary grid
	searchGridProducts: TProduct[];
	searchGridTotal: number;
	isLoadingSearchGridProducts: boolean;
	isSearchGridProductsLoaded: boolean;
	loadMoreSearchGridProducts: () => Promise<void>;
	hasMoreSearchGridProducts: boolean;

	// Zone 2 — worldwide carousel ([] in worldwide-fallback / no-city URL → consumer hides)
	searchCarouselProducts: TProduct[];
	isLoadingSearchCarouselProducts: boolean;
	isSearchCarouselProductsLoaded: boolean;

	// Zone 3 — collections carousel
	searchCollections: TCollection[];
	isLoadingSearchCollections: boolean;
	isSearchCollectionsLoaded: boolean;

	// Filter rail
	availableCityFilters: TSearchFilterItem[];
	availableSubcategoryFilters: TSearchFilterItem[];
	selectedCityCodes: string[];
	selectedSubcategoryIds: (number | string)[];
	setSelectedCityCodes: (codes: string[]) => void;
	setSelectedSubcategoryIds: (ids: (number | string)[]) => void;
	isLoadingFilters: boolean;

	// Resolved mode — 'city' (city has results), 'worldwide' (no city / fallback), or null (still resolving)
	searchMode: TSearchMode;

	// True when the initial-load orchestrator failed — consumer shows the error page.
	hasError: boolean;
};
