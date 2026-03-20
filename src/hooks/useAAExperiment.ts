import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { trackEvent } from 'Utils/analytics';
import { getExperimentTracked, getExperimentVariant } from 'Utils/stateUtils';

import { setExperimentTracked } from 'Actions/experiments';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { EXPERIMENT_NAMES } from 'Constants/experiments';

export const useAAExperiment = () => {
	const dispatch = useDispatch();
	const experimentVariant = useSelector((state: any) =>
		getExperimentVariant(state, EXPERIMENT_NAMES.AA_EXPERIMENT),
	);
	const isTracked = useSelector((state: any) =>
		getExperimentTracked(state, EXPERIMENT_NAMES.AA_EXPERIMENT),
	);

	useEffect(() => {
		if (experimentVariant && !isTracked) {
			trackEvent({
				eventName: ANALYTICS_EVENTS.EXPERIMENT_VIEWED,
				[ANALYTICS_PROPERTIES.EXPERIMENT_NAME]:
					EXPERIMENT_NAMES.AA_EXPERIMENT,
				[ANALYTICS_PROPERTIES.EXPERIMENT_VARIANT]: experimentVariant,
			});

			dispatch(setExperimentTracked(EXPERIMENT_NAMES.AA_EXPERIMENT));
		}
	}, [experimentVariant, isTracked, dispatch]);
};
