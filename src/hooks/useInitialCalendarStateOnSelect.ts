import type { RootStateOrAny } from 'react-redux';
import { useSelector  } from 'react-redux';

import { isWhitelabel } from 'Utils/hostUtils';
import { getHost } from 'Utils/stateUtils';

import { EXPERIMENT_NAMES , VARIANTS } from 'Constants/experiments';

export const useInitialCalendarStateOnSelect = (id: string) => {
	const host = useSelector(getHost);
	const isCalendarOpenOnSelectPageExperimentEnabled = useSelector(
		(state: RootStateOrAny) =>
			state?.experiments?.experiments?.[
				EXPERIMENT_NAMES.CALENDAR_OPEN_ON_SELECT_PAGE
			] === VARIANTS.TREATMENT,
	);

	if (!id) return false;
	if (!isCalendarOpenOnSelectPageExperimentEnabled) {
		return false;
	}
	const isMb = isWhitelabel({ host });
	const document = typeof window !== 'undefined' ? window.document : null;
	const documentReferrer = document ? document.referrer : null;

	// Coming directly from URL would result in documentReffer being ''
	// So we default to true in that case
	const isReferrerBookingFlow = documentReferrer
		? documentReferrer?.includes('/book')
		: true;

	// Detect back/forward navigation
	const isBackForwardFromCheckout =
		typeof window !== 'undefined'
			? sessionStorage.getItem('isBackForwardFromCheckout')
			: false;
	const isCalendarInitiallyOpen =
		isMb && !isReferrerBookingFlow && !isBackForwardFromCheckout;

	return isCalendarInitiallyOpen;
};
