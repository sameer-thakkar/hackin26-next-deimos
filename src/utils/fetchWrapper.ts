/*Utils */
import {
	isProductionEnvironment,
	isServer,
	isTestingEnvironment,
} from 'Utils/envUtils';

import { store } from 'Store/configureStore';
import { getExperiments } from 'Reducers/experiments';

import { LOG_CATEGORIES, LOG_LEVELS } from 'Constants/constants';

import { sendCoralogixLog } from './coralogix/log';
import { trackEvent } from './analytics';
import { addUkExtraChargeExperimentHeaders } from './fetchUtils';
import resolveResponse from './resolveResponse';

const getTracer = () => {
	if (isServer()) {
		try {
			// eslint-disable-next-line @typescript-eslint/no-var-requires
			return require('dd-trace');
		} catch {
			return null;
		}
	}
	return null;
};

// Tag that tells Datadog to auto-generate trace.* metrics for custom spans
const MEASURED = { '_dd.measured': 1 };

/**
 * Server-side fetch using Node's http/https module with socket-level timing spans.
 * Produces child spans under networkSpan: fetch_dns_lookup, fetch_tcp_connect,
 * fetch_tls_handshake, fetch_ttfb, fetch_content_transfer.
 * For reused keep-alive connections, only fetch_ttfb + fetch_content_transfer are created.
 */
const timedServerFetch = (
	url: string,
	options: Record<string, any>,
	tracer: any,
	networkSpan: any,
): Promise<any> => {
	return new Promise((resolve, reject) => {
		const parsedUrl = new URL(url);
		const isHttps = parsedUrl.protocol === 'https:';
		// eslint-disable-next-line @typescript-eslint/no-var-requires
		const httpModule = isHttps ? require('https') : require('http');

		const reqOptions = {
			hostname: parsedUrl.hostname,
			port: parsedUrl.port || (isHttps ? 443 : 80),
			path: parsedUrl.pathname + parsedUrl.search,
			method: options?.method || 'GET',
			headers: { ...options?.headers },
		};

		let dnsSpan: any = null;
		let tcpSpan: any = null;
		let tlsSpan: any = null;
		let ttfbSpan: any = null;

		// Activate networkSpan as the current context so dd-trace's http plugin
		// creates its auto-instrumented GET span as a child of fetch_network,
		// keeping it in the same hierarchy as our custom timing spans.
		const makeRequest = () =>
			httpModule.request(reqOptions, (res: any) => {
				ttfbSpan?.finish();

				const transferSpan = networkSpan
					? tracer.startSpan('fetch_content_transfer', {
							childOf: networkSpan,
							tags: MEASURED,
					  })
					: null;

				const chunks: Uint8Array[] = [];
				res.on('data', (chunk: Uint8Array) => chunks.push(chunk));
				res.on('end', () => {
					transferSpan?.finish();
					const bodyStr = Buffer.concat(chunks).toString('utf-8');
					const resHeaders = new Headers(
						res.headers as Record<string, string>,
					);
					resolve({
						ok: res.statusCode >= 200 && res.statusCode < 300,
						status: res.statusCode,
						statusText: res.statusMessage,
						url,
						headers: resHeaders,
						json: () => {
							try {
								return Promise.resolve(JSON.parse(bodyStr));
							} catch {
								return Promise.reject(
									new SyntaxError(
										'Response body is not valid JSON',
									),
								);
							}
						},
						text: () => Promise.resolve(bodyStr),
					});
				});
				res.on('error', (err: Error) => {
					transferSpan?.setTag('error', true);
					transferSpan?.finish();
					reject(err);
				});
			});

		const req = tracer
			? tracer.scope().activate(networkSpan, makeRequest)
			: makeRequest();

		req.on('socket', (socket: any) => {
			if (socket.connecting) {
				dnsSpan = networkSpan
					? tracer.startSpan('fetch_dns_lookup', {
							childOf: networkSpan,
							tags: MEASURED,
					  })
					: null;

				socket.once('lookup', () => {
					dnsSpan?.finish();
					tcpSpan = networkSpan
						? tracer.startSpan('fetch_tcp_connect', {
								childOf: networkSpan,
								tags: MEASURED,
						  })
						: null;
				});

				socket.once('connect', () => {
					tcpSpan?.finish();
					if (isHttps) {
						tlsSpan = networkSpan
							? tracer.startSpan('fetch_tls_handshake', {
									childOf: networkSpan,
									tags: MEASURED,
							  })
							: null;
					} else {
						ttfbSpan = networkSpan
							? tracer.startSpan('fetch_ttfb', {
									childOf: networkSpan,
									tags: MEASURED,
							  })
							: null;
					}
				});

				socket.once('secureConnect', () => {
					tlsSpan?.finish();
					ttfbSpan = networkSpan
						? tracer.startSpan('fetch_ttfb', {
								childOf: networkSpan,
								tags: MEASURED,
						  })
						: null;
				});
			} else {
				// Connection reused. The socket event fires via process.nextTick so
				// this callback runs after req.end() but before any I/O response can
				// arrive — creating the span here is timing-equivalent to req.end()
				// and avoids the duplicate that the old req.end() guard produced for
				// new connections (both the guard AND 'connect'/'secureConnect' would
				// have created a span).
				ttfbSpan = networkSpan
					? tracer.startSpan('fetch_ttfb', {
							childOf: networkSpan,
							tags: { ...MEASURED, 'connection.reused': true },
					  })
					: null;
			}
		});

		req.on('error', (err: Error) => {
			dnsSpan?.finish();
			tcpSpan?.finish();
			tlsSpan?.finish();
			ttfbSpan?.finish();
			reject(err);
		});

		// Per-request timeout guards against slow-reading upstreams (complements
		// the agent-level idle timeout which only covers free-pool sockets).
		req.setTimeout(30_000, () => {
			if (isProductionEnvironment() || isTestingEnvironment()) {
				sendCoralogixLog({
					title: 'SSR fetch timeout after 30s',
					severity: LOG_LEVELS.ERROR as any,
					methodName: 'timedServerFetch',
					metaData: { url },
					category: LOG_CATEGORIES.API_ERROR,
				});
			}
			req.destroy(new Error('Request timeout after 30s'));
		});

		if (options?.body) {
			req.write(options.body);
		}

		req.end();
	});
};

const FETCH_PARAMS = {
	credentials: 'include',
	referrerPolicy: 'no-referrer-when-downgrade',
};

const HSID_HEADER = 'X-H-SID';

// Convert Headers instance, HeadersInit, or plain object to a plain object
const headersToObject = (
	headers: HeadersInit | Record<string, string> | undefined,
): Record<string, string> => {
	if (!headers) return {};
	if (headers instanceof Headers) {
		return Object.fromEntries(headers.entries());
	}
	if (Array.isArray(headers)) {
		return Object.fromEntries(headers);
	}
	return headers as Record<string, string>;
};

const TRAILING_SLASH_SOURCES = [
	'api.headout.com',
	'api.test-headout.com',
	'headout.com/api',
	'test-headout.com/api',
	process.env.NEXT_PUBLIC_API_BASE_URL_INTERNAL,
	process.env.API_BASE_URL_INTERNAL,
];

const addTrailingSlash = (url?: string) => {
	const host = typeof window !== 'undefined' ? window.location.host : '';
	if (url && TRAILING_SLASH_SOURCES.some(domain => url.includes(domain!))) {
		const [path, query] = url.split('?');
		let finalUrl = path.endsWith('/') ? path : `${path}/`;
		if (query) finalUrl += `?${query}`;

		return finalUrl;
	}

	return url;
};

const fetchWrapper = (
	source?: string,
	{ hsid, ...options }: Record<string, any> = {},
) => {
	const sourceWithTrailingSlash = addTrailingSlash(source);

	const tracer = getTracer();
	const activeSpan = tracer?.scope()?.active();
	const parentSpan = activeSpan
		? tracer?.startSpan('fetch_wrapper', {
				childOf: activeSpan,
				tags: {
					...MEASURED,
					'fetch.url': sourceWithTrailingSlash,
					'fetch.method': options?.method || 'GET',
				},
		  })
		: null;

	const headerPrepSpan = parentSpan
		? tracer?.startSpan('fetch_header_prep', {
				childOf: parentSpan,
				tags: MEASURED,
		  })
		: null;

	const reqHeaders: Record<string, string> = {
		...headersToObject(options?.headers),
		...(hsid && {
			[HSID_HEADER]: hsid,
		}),
	};

	// Add UK Extra Charge experiment headers (price transparency + country code)
	try {
		const state = store?.getState?.();
		const experiments = state ? getExperiments(state) : undefined;
		addUkExtraChargeExperimentHeaders(reqHeaders, experiments, state);
	} catch {
		// Silently fail — don't break API requests if experiment parsing fails
	}

	if (Object.keys(reqHeaders).length) {
		options.headers = reqHeaders;
	}

	headerPrepSpan?.finish();

	const networkSpan = parentSpan
		? tracer?.startSpan('fetch_network', {
				childOf: parentSpan,
				tags: { ...MEASURED, 'fetch.url': sourceWithTrailingSlash },
		  })
		: null;

	const fetchPromise =
		isServer() && tracer && networkSpan && sourceWithTrailingSlash
			? timedServerFetch(
					sourceWithTrailingSlash,
					// FETCH_PARAMS intentionally excluded: credentials/referrerPolicy are
					// browser-only with no effect on Node.js http.request(). If FETCH_PARAMS
					// gains server-compatible fields (e.g. signal), merge them here.
					Object.assign({}, options),
					tracer,
					networkSpan,
			  )
			: fetch(
					// @ts-expect-error TS(2769): No overload matches this call.
					sourceWithTrailingSlash,
					Object.assign({}, FETCH_PARAMS, options),
			  );

	return fetchPromise
		.then(async response => {
			networkSpan?.addTags({
				'http.status_code': response.status,
				'http.content_length': response.headers?.get('content-length'),
			});
			networkSpan?.finish();

			const resolveSpan = parentSpan
				? tracer?.startSpan('fetch_resolve_response', {
						childOf: parentSpan,
						tags: {
							...MEASURED,
							'http.status_code': response.status,
						},
				  })
				: null;

			try {
				const result = await resolveResponse(response);
				resolveSpan?.finish();
				parentSpan?.finish();
				return result;
			} catch (err) {
				resolveSpan?.setTag('error', true);
				resolveSpan?.finish();
				parentSpan?.setTag('error', true);
				parentSpan?.finish();
				throw err;
			}
		})
		.catch(error => {
			// span.finish() is idempotent — safe to call even if already finished
			networkSpan?.setTag('error', true);
			networkSpan?.finish();
			parentSpan?.setTag('error', true);
			parentSpan?.finish();

			const errorDetails = {
				url: sourceWithTrailingSlash,
				...(error instanceof TypeError
					? { type: 'Network error', message: error?.message }
					: error),
			};

			if (typeof window !== 'undefined' && error instanceof TypeError) {
				trackEvent({
					eventName: 'Potential Cors Error',
					category: 'API',
					metaData: errorDetails,
				});
			}

			if (error.status >= 400 && isProductionEnvironment()) {
				sendCoralogixLog({
					title: `Error fetching data`,
					severity: LOG_LEVELS.ERROR as any,
					methodName: 'fetchWrapper',
					metaData: errorDetails,
					category: LOG_CATEGORIES.API_ERROR,
				});
			}
			return Promise.reject(error);
		});
};

export default fetchWrapper;
