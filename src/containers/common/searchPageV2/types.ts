import type { TCollection } from 'Zustand/entityTypes/collection';
import type { TProduct } from 'Zustand/entityTypes/product';
import type {
	TSearchFilterItem,
	TSearchMode,
} from 'Zustand/slices/searchResults';

import type { RecipeVariant } from '@headout/pixie/types';

import type { cancellationDescriptorLabelStyle } from './styles';

export type TSearchPageV2Props = {
	params?: { q?: string; c?: string };
	helmetFunctions?: Record<string, unknown>;
	isMobile: boolean;
};

export type TSearchProductGridZoneProps = {
	isMobile: boolean;
	query: string;
	contextCityCode?: string;
	products: TProduct[];
	availableCityFilters: TSearchFilterItem[];
	availableSubcategoryFilters: TSearchFilterItem[];
	selectedCityCodes: string[];
	selectedSubcategoryIds: (number | string)[];
	setSelectedCityCodes: (codes: string[]) => void;
	setSelectedSubcategoryIds: (ids: (number | string)[]) => void;
	isLoading: boolean;
	hasMore: boolean;
	totalProducts: number;
	searchMode: TSearchMode;
	loadMore: () => Promise<void>;
};

export type TSearchProductCarouselZoneProps = {
	isMobile: boolean;
	query: string;
	contextCityCode?: string;
	cityDisplayName?: string;
	products: TProduct[];
	isLoading: boolean;
};

export type TSearchCollectionsCarouselZoneProps = {
	isMobile: boolean;
	query: string;
	contextCityCode?: string;
	collections: TCollection[];
	isLoading: boolean;
};

export type TMapProductToGridItemProps = {
	product: TProduct;
	index: number;
	currentCityCode: string;
	isMobile: boolean;
	searchMode: TSearchMode;
	onClick?: (product: TProduct, index: number) => void;
	productCardType: RecipeVariant<
		typeof cancellationDescriptorLabelStyle
	>['productCardType'];
};

export type TBuildFiltersArgs = {
	availableCityFilters: TSearchFilterItem[];
	availableSubcategoryFilters: TSearchFilterItem[];
	selectedCityCodes: string[];
	selectedSubcategoryIds: (number | string)[];
	cityFilterTitle: string;
	categoryFilterTitle: string;
};

export type TSearchContext = {
	query: string;
	cityContext?: string;
};

export type TFilterItemLike = {
	id: string | number;
	label: string;
	isSelected?: boolean;
};

export type TProductCardClickArgs = TSearchContext & {
	product: TProduct;
	index: number;
	zone: string;
};

export type TCollectionCardClickArgs = TSearchContext & {
	collection: TCollection;
	index: number;
	zone: string;
};

export type TFilterPillClickArgs = TSearchContext & {
	filterId: string;
	item: TFilterItemLike;
};

export type TOverallFilterAppliedArgs = TSearchContext & {
	filterId: string;
	selectedItems: TFilterItemLike[];
};

export type TShowMoreClickArgs = TSearchContext & {
	offset: number;
};
