import { isServer } from './envUtils';

const defer =
	(typeof window !== 'undefined' &&
		'requestIdleCallback' in window &&
		window.requestIdleCallback) ||
	(cb => window.setTimeout(cb, 1));

export default isServer() ? () => {} : defer.bind(window);

// ─── Shared idle-task queue ───────────────────────────────────────────────────
//
// Problem: on hydration, several components each call scheduleIdleTask() in the
// same render cycle.  If every task registers its own requestIdleCallback /
// setTimeout(cb, 0), the browser may drain all of them consecutively inside a
// single idle slot, producing a long synchronous block that Lighthouse measures
// as Total Blocking Time (TBT).
//
// Fix: funnel every task through one shared queue.  The queue is kicked off on
// the first idle frame and then advances one task per 50 ms.  Each task gets
// its own JS frame, keeping individual execution units well below the 50 ms
// "long-task" threshold that drives TBT.
// ─────────────────────────────────────────────────────────────────────────────

type TIdleWin = Window & {
	requestIdleCallback?: (
		cb: IdleRequestCallback,
		opts?: IdleRequestOptions,
	) => number;
};

/** Tasks waiting to run. */
const idleQueue: Array<() => void> = [];
let isQueueRunning = false;

function drainQueue(): void {
	if (idleQueue.length === 0) {
		isQueueRunning = false;
		return;
	}
	const task = idleQueue.shift()!;
	task();
	// 50 ms gap: each subsequent task lands in a separate JS frame, preventing
	// a pile-up that would inflate TBT.
	window.setTimeout(drainQueue, 50);
}

function kickQueue(): void {
	if (isQueueRunning) return;
	isQueueRunning = true;

	const win = window as TIdleWin;
	if (win.requestIdleCallback) {
		// Wait for a genuine idle frame before starting to drain.
		win.requestIdleCallback(drainQueue, { timeout: 1000 });
	} else {
		window.setTimeout(drainQueue, 0);
	}
}

/**
 * Schedules a callback through a shared idle-task queue (backed by
 * requestIdleCallback / setTimeout) and returns a cleanup function to cancel
 * it before execution.
 *
 * Tasks are drained one-by-one with a 50 ms gap between them so they each land
 * in their own JS frame, preventing the thundering-herd TBT spike that occurs
 * when many components register independent idle callbacks during hydration.
 *
 * When `delay` is provided, the task is held behind a real setTimeout for that
 * many milliseconds before entering the shared queue. Use this to push work
 * past the TBT measurement window (e.g. delay=3000 keeps widget mounting out
 * of the FCP→TTI window entirely).
 *
 * @example
 * useEffect(() => {
 *   const cancel = scheduleIdleTask(() => {
 *     // non-critical work
 *   }, 3000);
 *   return cancel;
 * }, [dep]);
 */
export const scheduleIdleTask = (
	callback: () => void,
	delay = 0,
): (() => void) => {
	if (isServer()) return () => {};

	if (delay > 0) {
		let cancelled = false;
		const tid = window.setTimeout(() => {
			if (cancelled) return;
			idleQueue.push(callback);
			kickQueue();
		}, delay);
		return () => {
			cancelled = true;
			window.clearTimeout(tid);
		};
	}

	idleQueue.push(callback);
	kickQueue();

	return () => {
		const idx = idleQueue.indexOf(callback);
		if (idx >= 0) idleQueue.splice(idx, 1);
	};
};
