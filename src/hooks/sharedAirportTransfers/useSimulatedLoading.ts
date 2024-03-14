import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Custom hook that simulates loading state for a specified duration.
 *
 * @param loadingTimeInMS - The duration in milliseconds for which the loading state should be simulated. Default is 300ms.
 * @returns An object containing the `isLoading` state and the `withSimulateLoading` function.
 */
export const useSimulatedLoading = (loadingTimeInMS: number = 500) => {
	const [isLoading, setIsLoading] = useState(false);

	const timeoutId = useRef<NodeJS.Timeout | null>(null);

	/**
	 * Function that wraps a given function and simulates loading for a specified duration. function is called immediately.
	 */
	const withSimulateLoading = useCallback(
		<T>(func?: (...args: T[]) => void) => {
			return function (...args: T[]) {
				if (timeoutId.current) {
					clearTimeout(timeoutId.current);
				}
				setIsLoading(true);

				func?.(...args);

				const timeout = setTimeout(() => {
					setIsLoading(false);
				}, loadingTimeInMS);

				timeoutId.current = timeout;
			};
		},
		[loadingTimeInMS],
	);

	useEffect(() => {
		return () => {
			if (timeoutId.current) {
				clearTimeout(timeoutId.current);
			}
		};
	}, []);

	return { isLoading, withSimulateLoading };
};
