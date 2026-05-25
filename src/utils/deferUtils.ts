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
// Fix: funnel every task through one shared queue. Between tasks we wait for
// the next idle frame via `requestIdleCallback` so the browser interleaves
// input, paint, and other high-priority work. Falls back to setTimeout(50) on
// Safari (no rIC support).
// ─────────────────────────────────────────────────────────────────────────────

type TIdleWin = Window & {
	requestIdleCallback?: (
		cb: IdleRequestCallback,
		opts?: IdleRequestOptions,
	) => number;
};

type TTaskFn = () => void;

/** Tasks waiting to run. */
const idleQueue: TTaskFn[] = [];
let isQueueRunning = false;

/**
 * Wait for the next idle slot. Uses `requestIdleCallback` where supported
 * (Chrome, Edge, Firefox); falls back to setTimeout(50) on Safari — the same
 * gap the previous implementation used.
 */
const waitForIdle = (): Promise<void> => {
	const win = window as TIdleWin;
	if (win.requestIdleCallback) {
		return new Promise(resolve =>
			win.requestIdleCallback!(() => resolve(), { timeout: 1000 }),
		);
	}
	return new Promise(resolve => window.setTimeout(resolve, 50));
};

async function drainQueue(): Promise<void> {
	while (idleQueue.length > 0) {
		const task = idleQueue.shift()!;
		try {
			task();
		} catch (_) {
			// Swallow per-task errors so one bad callback doesn't stall the queue.
		}
		// Yield back to the browser for one idle frame between tasks.
		await waitForIdle();
	}
	isQueueRunning = false;
}

function kickQueue(): void {
	if (isQueueRunning) return;
	isQueueRunning = true;
	// Drain starts on the next idle frame so we don't extend the current task.
	void waitForIdle().then(drainQueue);
}

/**
 * Schedules a callback through a shared idle-task queue and returns a cleanup
 * function to cancel it before execution.
 *
 * Tasks are drained one-by-one with a `requestIdleCallback`-based yield
 * between them (or a 50 ms setTimeout fallback on Safari), so input and paint
 * can preempt the drain.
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
	callback: TTaskFn,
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
