import type { Dispatch, SetStateAction } from 'react';

import type { getLocationObjectFromRouter } from 'Utils/urlUtils';

export type TProductListSortAndCountProps = {
	isLoading?: boolean;
	totalItems: number;
	cityCode: string;
	categoryId: string;
	productIds: Array<number>;
	location: ReturnType<typeof getLocationObjectFromRouter>;
	subCategoryId: string;
	pageSortingParams: string;
	setPageSortingParams: Dispatch<SetStateAction<string>>;
	fetchTopExperiencesProducts: (params?: {
		offset: number;
		limit: number;
	}) => void;
};
