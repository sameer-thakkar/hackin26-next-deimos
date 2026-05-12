import type { Store } from 'redux';

import { trackEvent } from 'Utils/analytics';
import PlatformUtils from 'Utils/platformUtils';

import { setExperimentTracked } from 'Actions/experiments';
import { getExperiment, getExperimentTracked } from 'Reducers/experiments';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { ANALYTICS_PLATFORM } from 'Constants/constants';
import { EXPERIMENT_NAMES } from 'Constants/experiments';

export function trackUKExtraChargeExperiment(store: Store) {
	const state = store.getState();
	const variant = getExperiment(
		state,
		EXPERIMENT_NAMES.UK_EXTRA_CHARGE_EXPERIMENT,
	);
	const alreadyTracked = getExperimentTracked(
		state,
		EXPERIMENT_NAMES.UK_EXTRA_CHARGE_EXPERIMENT,
	);

	if (variant && !alreadyTracked) {
		trackEvent({
			eventName: ANALYTICS_EVENTS.EXPERIMENT_VIEWED,
			[ANALYTICS_PROPERTIES.EXPERIMENT_NAME]:
				EXPERIMENT_NAMES.UK_EXTRA_CHARGE_EXPERIMENT,
			[ANALYTICS_PROPERTIES.EXPERIMENT_VARIANT]: variant,
			[ANALYTICS_PROPERTIES.SERVICE_NAME]: 'next-deimos',
			[ANALYTICS_PROPERTIES.PLATFORM_NAME]: PlatformUtils.isDesktop()
				? ANALYTICS_PLATFORM.DESKTOP
				: ANALYTICS_PLATFORM.MOBILE,
		});
		store.dispatch(
			setExperimentTracked(EXPERIMENT_NAMES.UK_EXTRA_CHARGE_EXPERIMENT),
		);
	}
}
