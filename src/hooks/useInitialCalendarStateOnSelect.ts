import type { RootStateOrAny } from 'react-redux';
import { useDispatch, useSelector } from 'react-redux';

import { trackEvent } from 'Utils/analytics';
import { isWhitelabel } from 'Utils/hostUtils';
import { getHost } from 'Utils/stateUtils';

import { setExperimentTracked } from 'Actions/experiments';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { EXPERIMENT_NAMES, VARIANTS } from 'Constants/experiments';

export const useInitialCalendarStateOnSelect = (id: string) => {
	const host = useSelector(getHost);
	const calendarOpenOnSelectPageExperimentVariant = useSelector(
		(state: RootStateOrAny) =>
			state?.experiments?.experiments?.[
				EXPERIMENT_NAMES.CALENDAR_OPEN_ON_SELECT_PAGE
			],
	);
	const dispatch = useDispatch();
	const isCalendarOpenOnSelectPageExperimentTracked = useSelector(
		(state: RootStateOrAny) =>
			state?.experiments?.experimentTracked?.[
				EXPERIMENT_NAMES.CALENDAR_OPEN_ON_SELECT_PAGE
			],
	);
	const isCalendarOpenOnSelectPageExperimentEnabled =
		calendarOpenOnSelectPageExperimentVariant === VARIANTS.TREATMENT;

	if (
		calendarOpenOnSelectPageExperimentVariant &&
		!isCalendarOpenOnSelectPageExperimentTracked
	) {
		trackEvent({
			eventName:
				ANALYTICS_EVENTS.CALENDAR_OPEN_ON_SELECT_PAGE.EXPERIMENT_VIEWED,
			[ANALYTICS_PROPERTIES.EXPERIMENT_NAME]:
				EXPERIMENT_NAMES.CALENDAR_OPEN_ON_SELECT_PAGE,
			[ANALYTICS_PROPERTIES.EXPERIMENT_VARIANT]:
				calendarOpenOnSelectPageExperimentVariant,
		});

		dispatch(
			setExperimentTracked(EXPERIMENT_NAMES.CALENDAR_OPEN_ON_SELECT_PAGE),
		);
	}

	if (!id || !isCalendarOpenOnSelectPageExperimentEnabled) {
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
