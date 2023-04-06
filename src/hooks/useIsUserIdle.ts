import React, { useEffect, useRef } from 'react';

import useActivityObserver from 'Hooks/useActivityObserver';

import { ACTIVITY_TYPES } from 'Constants/constants';

/**
 * Hook to check if the user is idle
 * @param timeout - timeout in ms after which the user is considered idle
 * @param ignoredActivities - activity types to ignore; default - `ACTIVITY_TYPES.BLUR` (focus out of tab/app switch etc.)
 * @param isDesktop
 */

const useIsUserIdle = (
	timeout: number,
	ignoredActivities = [ACTIVITY_TYPES.BLUR],
	isDesktop: any,
) => {
	const { lastAction } = useActivityObserver(null, 250);
	const [isUserIdle, setIsUserIdle] = React.useState(false);
	const lastTimeoutId = useRef(null);

	useEffect(() => {
		if (isDesktop || ignoredActivities.includes(lastAction.type)) return;

		/**
		 * If timeout id exits => a timeout is on going -> clear that timeout
		 */
		if (lastTimeoutId.current) {
			clearTimeout(lastTimeoutId.current);
			lastTimeoutId.current = null;

			setIsUserIdle(false);
		}

		/**
		 * Set a new timeout for every change in lastAction - type/timestamp
		 */
		// @ts-expect-error TS(2322): Type 'Timeout' is not assignable to type 'null'.
		lastTimeoutId.current = setTimeout(() => {
			setIsUserIdle(true);
		}, timeout);

		return () => {
			// Do not clear timeout if mounted or ignored activities
			if (
				lastAction.type !== ACTIVITY_TYPES.MOUNT &&
				!ignoredActivities.includes(lastAction.type)
			) {
				// @ts-expect-error TS(2769): No overload matches this call.
				clearTimeout(lastTimeoutId.current);
			}
		};
	}, [
		ignoredActivities,
		isDesktop,
		lastAction.timestamp,
		lastAction.type,
		timeout,
	]);

	return isUserIdle;
};

export default useIsUserIdle;
