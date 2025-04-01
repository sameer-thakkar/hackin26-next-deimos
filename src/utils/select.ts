import {
	BOOKING_FLOW_TYPE,
	DISABLE_SELECT_PAGE_DOMAINS,
} from 'Constants/constants';

import { hasMultipleAvailableVariants } from './productUtils';

const filterDomain = (url: string) => {
	return url
		?.replace('https://', '')
		?.replace('http://', '')
		?.replace('www.', '')
		?.split('/')[0]
		?.replace('.com', '');
};

export const checkSelectPageExperimentEligibility = ({
	product,
	currentUrl,
}: {
	product: any;
	currentUrl: string;
}) => {
	return (
		product?.flowType === BOOKING_FLOW_TYPE.NORMAL &&
		hasMultipleAvailableVariants(product) &&
		// currentUrl.includes('book.') &&
		!DISABLE_SELECT_PAGE_DOMAINS.includes(filterDomain(currentUrl))
	);
};
