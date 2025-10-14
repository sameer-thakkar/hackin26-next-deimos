import { BOOKING_FLOW_TYPE } from 'Constants/constants';

import { isTourGroupOpenDated } from './bookingFlowUtils';
import { isHeadoutHost } from './hostUtils';
import { isHopOnHopOffFlow, isSingleVariantProduct } from './productUtils';

const EXCLUDED_FLOW_TYPES_FOR_HEADOUT_HOST = [
	BOOKING_FLOW_TYPE.SEATMAP,
	BOOKING_FLOW_TYPE.EXTERNAL_SEATMAP,
	BOOKING_FLOW_TYPE.SVG,
	BOOKING_FLOW_TYPE.COMBO,
	BOOKING_FLOW_TYPE.RESERVATION,
	BOOKING_FLOW_TYPE.PRIVATE_AIRPORT_TRANSFER,
	BOOKING_FLOW_TYPE.SHARED_AIRPORT_TRANSFER,
	BOOKING_FLOW_TYPE.POINT_TO_POINT_TRANSPORT,
];

export const checkSelectPageExperimentEligibility = ({
	product,
	currentUrl,
}: {
	product: any;
	currentUrl: string;
}) => {
	const isOpenDated = isTourGroupOpenDated(product);

	if (isOpenDated) {
		return false;
	}

	return (
		(isSingleVariantProduct(product) &&
			product?.flowType === BOOKING_FLOW_TYPE.NORMAL) ||
		isHopOnHopOffFlow(product) ||
		(isHeadoutHost(currentUrl) &&
			!EXCLUDED_FLOW_TYPES_FOR_HEADOUT_HOST.includes(product?.flowType))
	);
};
