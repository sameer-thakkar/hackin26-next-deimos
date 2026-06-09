import { useEffect } from 'react';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import { trackEvent } from 'Utils/analytics';
import { getIsClientSideExperimentResolutionPending } from 'Utils/stateUtils';

import { setExperimentTracked } from 'Actions/experiments';
import { getExperiment, getExperimentTracked } from 'Reducers/experiments';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';

import type { TUseAbTesting } from './types';

/**
 * Tracks A/B experiment exposure by firing `EXPERIMENT_VIEWED` exactly once
 * per session, after client-side experiment resolution is complete.
 *
 * The event is fired only when all of the following are true:
 * - The user has been assigned a variant (`variant` is non-null)
 * - Client-side resolution is no longer pending
 * - `noTrack` is `false`
 * - `customEligibilityCheckFn` (if provided) returns `true`
 * - The event has not already been tracked for this experiment
 *
 * @param experimentName - The experiment identifier, used as `EXPERIMENT_NAME` in the analytics event
 * @param noTrack - When `true`, suppresses all tracking (e.g. for bots or server renders). Defaults to `false`
 * @param additionalEventProps - Extra key-value pairs merged into the `EXPERIMENT_VIEWED` event payload
 * @param customEligibilityCheckFn - Optional predicate evaluated each render; tracking is skipped if it returns `false` or throws
 *
 * @returns `isEligible` — whether the user is in the experiment and passes custom eligibility;
 *          `variant` — the assigned bucket string, or `null`/`undefined` if unassigned;
 *          `isLoading` — `true` while client-side resolution is still pending
 */
export function useABTesting({
	experimentName,
	noTrack = false,
	additionalEventProps,
	customEligibilityCheckFn,
}: TUseAbTesting) {
	const dispatch = useAppDispatch();
	const variant = useAppSelector(state =>
		getExperiment(state, experimentName),
	);
	const tracked = useAppSelector(state =>
		getExperimentTracked(state, experimentName),
	);
	const clientSideResolutionPending = useAppSelector(
		getIsClientSideExperimentResolutionPending,
	);

	let customEligibilityOk = true;
	if (customEligibilityCheckFn) {
		try {
			customEligibilityOk = customEligibilityCheckFn();
		} catch {
			customEligibilityOk = false;
		}
	}
	const isEligible = Boolean(variant) && customEligibilityOk;

	useEffect(() => {
		if (
			noTrack ||
			clientSideResolutionPending ||
			!variant ||
			!isEligible ||
			tracked
		) {
			return;
		}

		trackEvent({
			eventName: ANALYTICS_EVENTS.EXPERIMENT_VIEWED,
			[ANALYTICS_PROPERTIES.EXPERIMENT_NAME]: experimentName,
			[ANALYTICS_PROPERTIES.EXPERIMENT_VARIANT]: variant,
			...additionalEventProps,
		});
		dispatch(setExperimentTracked(experimentName));
	}, [
		additionalEventProps,
		dispatch,
		clientSideResolutionPending,
		experimentName,
		isEligible,
		noTrack,
		tracked,
		variant,
	]);

	return {
		isEligible,
		variant,
		isLoading: clientSideResolutionPending,
	};
}
