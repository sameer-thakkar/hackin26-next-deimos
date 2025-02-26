import {
	BOOKING_FLOW_TYPE,
	DISABLE_SELECT_PAGE_DOMAINS,
	HSID_DEFAULT_VALUE,
} from 'Constants/constants';

import PlatformUtils from './platformUtils';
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
	hsid,
}: {
	product: any;
	currentUrl: string;
	hsid: string;
}) => {
	return (
		product?.flowType === BOOKING_FLOW_TYPE.NORMAL &&
		!PlatformUtils.isDesktop() &&
		hasMultipleAvailableVariants(product) &&
		currentUrl.includes('book.') &&
		hsid &&
		hsid !== HSID_DEFAULT_VALUE &&
		!DISABLE_SELECT_PAGE_DOMAINS.includes(filterDomain(currentUrl))
	);
};
