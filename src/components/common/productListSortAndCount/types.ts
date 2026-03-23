import type { Dispatch, SetStateAction } from 'react';

import type { getLocationObjectFromRouter } from 'Utils/urlUtils';

export type TProductListSortAndCountProps = {
	isLoading?: boolean;
	totalItems: number;
	cityCode: string;
	productIds: Array<number>;
	location: ReturnType<typeof getLocationObjectFromRouter>;
	pageSortingParams: string;
	setPageSortingParams: Dispatch<SetStateAction<string>>;
	fetchTopExperiencesProducts: (params: {
		cityCode: string;
		queryParams: string;
		nextPageUrl: string | null;
	}) => void;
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
