import type { TCitiesMap } from 'Zustand/entityTypes/city';

export type TSearchListParams = {
	lang?: string;
	q?: string;
	c?: string;
};

export type TSearchListZState = {
	currentCityCode: string | null;
	cities: TCitiesMap;
};

export type TSearchListDispatchArgs = {
	query: string;
	cityCode: string;
};

export type TSearchListShowMoreArgs = TSearchListDispatchArgs & {
	nextPageUrl: string;
	isWorldWideSearch: boolean;
};

export type TProductSectionShowMoreArgs = {
	query: string;
	cityCode?: string;
	nextPageUrl: string;
	isWorldWideSearch: boolean;
};

export type TSearchListUrlChangeArgs = {
	nextQuery: string;
	nextCityCode: string;
};

export type TSearchListPageProps = {
	query?: string;
	cityCode?: string;
	cityBasedSearchResults?: any;
	worldWideSearchResults?: any;
	onMountDispatch?: (args: TSearchListDispatchArgs) => void;
	showMorePressed?: (args: TSearchListShowMoreArgs) => void;
	onAddWorldWideProduct?: (args: {
		query: string;
		cityHasResults?: boolean;
	}) => void;
	onUrlChange?: (args: TSearchListUrlChangeArgs) => void;
	zState?: TSearchListZState;
	isFetchingCityBasedResults?: boolean;
	isFetchingWorldWideResults?: boolean;
	helmetFunctions?: any;
	params?: TSearchListParams;
};
