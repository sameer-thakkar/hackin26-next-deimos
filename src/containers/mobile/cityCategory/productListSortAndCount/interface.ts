import { Dispatch, SetStateAction } from 'react';

import { getLocationObjectFromRouter } from 'Utils/urlUtils';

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
