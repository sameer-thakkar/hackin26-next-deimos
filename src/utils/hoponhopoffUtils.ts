import {
	BOOKING_FLOW_TYPE,
	EXCLUDED_HOHO_CITIES_FROM_HOHO_SELECT_PAGE,
} from 'Constants/constants';

export const isHopOnHopOffExperimentEligible = (product: any, host: string) => {
	return (
		product?.flowType === BOOKING_FLOW_TYPE.HOP_ON_HOP_OFF &&
		host?.includes('hop-on-hop-off') &&
		!EXCLUDED_HOHO_CITIES_FROM_HOHO_SELECT_PAGE.includes(
			product?.city?.code,
		) &&
		product?.variants?.length > 1
	);
};
