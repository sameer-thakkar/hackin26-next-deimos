import { isServer } from './envUtils';

const defer =
	(typeof window !== 'undefined' &&
		'requestIdleCallback' in window &&
		window.requestIdleCallback) ||
	(cb => window.setTimeout(cb, 1));

export default isServer() ? () => {} : defer.bind(window);

/**
 * Schedules a callback using requestIdleCallback (with setTimeout fallback)
 * and returns a cleanup function to cancel it. Designed for use in React
 * useEffect hooks to avoid blocking the main thread during hydration.
 *
 * @example
 * useEffect(() => {
 *   const cancel = scheduleIdleTask(() => {
 *     // non-critical work
 *   });
 *   return cancel;
 * }, [dep]);
 */
export const scheduleIdleTask = (
	callback: () => void,
	timeout = 1000,
): (() => void) => {
	if (isServer()) return () => {};

	const win = window as Window & {
		requestIdleCallback?: (
			cb: () => void,
			opts?: { timeout: number },
		) => number;
		cancelIdleCallback?: (handle: number) => void;
	};

	if (win.requestIdleCallback) {
		const handle = win.requestIdleCallback(callback, { timeout });
		return () => win.cancelIdleCallback?.(handle);
	}

	const handle = window.setTimeout(callback, 0);
	return () => window.clearTimeout(handle);
};
