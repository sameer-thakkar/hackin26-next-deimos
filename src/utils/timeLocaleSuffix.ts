import { DE_TIME_SUFFIX, NL_TIME_SUFFIX } from 'Constants/constants';

/**
 * Suffix after clock times for DE/NL (e.g. " Uhr"). Extracted from bookingUtils to
 * avoid circular imports: productUtils → bookingUtils → bookingFlowUtils → productUtils.
 */
export const getTrailingText = (lang: string): string => {
	if (lang === 'de') {
		return ` ${DE_TIME_SUFFIX}`;
	}
	if (lang === 'nl') {
		return ` ${NL_TIME_SUFFIX}`;
	}
	return '';
};
