export type TSortModeLabel =
	| 'CP_PICKED_FOR_YOU'
	| 'CP_SORT_POPULARITY'
	| 'CP_PRICE_LOW_HIGH'
	| 'CP_PRICE_HIGH_LOW';

export type TSortMode = {
	/** Display label for the sort option */
	label: TSortModeLabel;
	/** Value identifier for the sort option */
	value: string;
};

export type TSortOrderMode = {
	/** Unique key identifier for the sort mode */
	key: string;
	/** Display label for the sort option */
	label: TSortModeLabel;
	/** Sort type (POPULARITY, PRICE, etc.) */
	type: {
		key: string;
		urlParamValue: string | null;
		defaultOrder: string;
	};
	/** Sort order (ASC, DESC) */
	order: string | null;
};

export type TSortOrderProps = {
	/** Current location object with search params */
	location: {
		search: string;
	};
	/** List of product IDs for analytics */
	productIds?: string[];
	/** Callback to set page sorting params */
	setPageSortingParams: (params: string) => void;
	/** Callback to fetch product list with new sort params */
	onFetchProductList: (params: {
		cityCode: string;
		queryParams: string;
		nextPageUrl: string | null;
	}) => void;
	/** City code for fetching products */
	cityCode: string;
	/** Current page sorting params */
	pageSortingParams: string;
	/** Total number of items in the list */
	totalItems: number;
	/** Whether the component is rendered on mobile */
	isMobile?: boolean;
	/** Whether to show RECOMMENDED sort option */
	showRecommended?: boolean;
	/** Default sort mode key (RECOMMENDED, POPULARITY, etc.) */
	defaultSortMode?:
		| 'RECOMMENDED'
		| 'POPULARITY'
		| 'PRICE_LOW_TO_HIGH'
		| 'PRICE_HIGH_TO_LOW';
	/**
	 * Whether automated product rankings are in use.
	 * When true, POPULARITY sort order is ASC; when false, it is DESC.
	 */
	isAutomatedProductRankings?: boolean;
};
