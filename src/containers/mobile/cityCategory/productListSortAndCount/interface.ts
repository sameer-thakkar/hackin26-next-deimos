import type { Dispatch, SetStateAction } from 'react';

import type { getLocationObjectFromRouter } from 'Utils/urlUtils';

export type TProductListSortAndCountMobileProps = {
	isLoading?: boolean;
	totalItems: number;
	cityName: string;
	location: ReturnType<typeof getLocationObjectFromRouter>;
	setPageSortingParams: Dispatch<SetStateAction<string>>;
	fetchTopExperiencesProducts: (params?: {
		offset: number;
		limit: number;
	}) => void;
};
