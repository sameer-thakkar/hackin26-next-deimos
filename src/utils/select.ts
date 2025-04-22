import {
	BOOKING_FLOW_TYPE,
	DISABLE_SELECT_PAGE_DOMAINS,
} from 'Constants/constants';

import { hasMultipleAvailableVariants } from './productUtils';

export const checkSelectPageExperimentEligibility = ({
	product,
	currentUrl,
}: {
	product: any;
	currentUrl: string;
}) =>
	product?.flowType === BOOKING_FLOW_TYPE.NORMAL &&
	hasMultipleAvailableVariants(product) &&
	currentUrl.includes('book.') &&
	!DISABLE_SELECT_PAGE_DOMAINS.some(domain => currentUrl.includes(domain));
