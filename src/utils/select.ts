import { BOOKING_FLOW_TYPE } from 'Constants/constants';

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
	currentUrl.includes('book.');
