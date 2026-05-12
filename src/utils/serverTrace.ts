import { isServer } from 'Utils/envUtils';

let cachedTracer: unknown;
let tracerLookupAttempted = false;

const getTracer = (): {
	trace?: <T>(name: string, fn: () => T) => T;
	startSpan?: (
		name: string,
		options?: {
			childOf?: unknown;
			tags?: Record<string, unknown>;
		},
	) => {
		context?: () => unknown;
		setTag?: (key: string, value: unknown) => void;
		finish?: () => void;
	};
	scope?: () => {
		active?: () => unknown;
	};
} | null => {
	if (!isServer()) return null;
	if (tracerLookupAttempted) return cachedTracer as never;

	tracerLookupAttempted = true;
	try {
		// eslint-disable-next-line @typescript-eslint/no-require-imports -- server-only Datadog tracer
		cachedTracer = require('dd-trace');
	} catch {
		cachedTracer = null;
	}
	return cachedTracer as never;
};

export const getServerTracer = () => getTracer();

/**
 * Wrap a synchronous function in a Datadog span using the currently-active
 * span as parent. No-op on the client and when dd-trace is unavailable.
 *
 * Use this to instrument hot synchronous server-side work (state serialization,
 * deep-walks, large reducers) so its cost is visible in APM waterfalls.
 */
export const traceSync = <T>(name: string, fn: () => T): T => {
	const tracer = getTracer();
	if (!tracer?.trace) return fn();
	return tracer.trace(name, fn);
};

/**
 * Start a Datadog span using the currently-active span as parent. The caller
 * owns error tagging and finish(), keeping async instrumentation explicit.
 */
export const startServerSpan = (
	name: string,
	tags?: Record<string, unknown>,
) => {
	const tracer = getTracer();
	const parentSpan = tracer?.scope?.()?.active?.();
	return (
		tracer?.startSpan?.(name, {
			childOf: parentSpan ?? undefined,
			tags,
		}) ?? null
	);
};
