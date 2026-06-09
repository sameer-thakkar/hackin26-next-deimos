import { renderHook } from '@testing-library/react-hooks';

import useAttribution from './useAttribution';

/* ------------------------------------------------------------------ */
/*  Mocks                                                              */
/* ------------------------------------------------------------------ */

const mockCookiesGet = jest.fn<Record<string, string>, []>(() => ({}));
const mockCookiesSet = jest.fn();

jest.mock('nookies', () => ({
	__esModule: true,
	default: {
		get: (..._args: unknown[]) => mockCookiesGet(),
		set: (...args: unknown[]) => mockCookiesSet(...args),
	},
}));

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

/**
 * Override `window.location` fields for a single test.
 * The test setup already defines `window.location` as writable.
 */
const setLocation = (overrides: Partial<Location>) => {
	Object.assign(window.location, {
		href: 'https://www.headout.com/en/tour/123/',
		origin: 'https://www.headout.com',
		protocol: 'https:',
		host: 'www.headout.com',
		hostname: 'www.headout.com',
		port: '',
		pathname: '/en/tour/123/',
		search: '',
		hash: '',
		...overrides,
	});
};

const setReferrer = (value: string) => {
	Object.defineProperty(document, 'referrer', {
		value,
		writable: true,
		configurable: true,
	});
};

/** Extract the parsed attribution array from the last `Cookies.set` call. */
const getLastAttrCookie = (): Record<string, unknown>[] | null => {
	const calls = mockCookiesSet.mock.calls;
	if (!calls.length) return null;
	const lastCall = calls[calls.length - 1];
	// Cookies.set(ctx, name, value, options)
	return JSON.parse(lastCall[2]);
};

/* ------------------------------------------------------------------ */
/*  Tests                                                              */
/* ------------------------------------------------------------------ */

describe('useAttribution – oppref (OpenAI / ChatGPT)', () => {
	beforeEach(() => {
		jest.clearAllMocks();
		mockCookiesGet.mockReturnValue({});
		setReferrer('');
	});

	it('forwards oppref from URL when utm_source is "openai"', () => {
		setLocation({ search: '?utm_source=openai&oppref=abc123' });
		setReferrer('');

		renderHook(() => useAttribution());

		const attr = getLastAttrCookie();
		expect(attr).not.toBeNull();
		expect(attr![attr!.length - 1]).toMatchObject({ oppref: 'abc123' });
	});

	it('forwards oppref from URL when utm_source is "chatgpt" (case-insensitive)', () => {
		setLocation({ search: '?utm_source=ChatGPT&oppref=xyz789' });
		setReferrer('');

		renderHook(() => useAttribution());

		const attr = getLastAttrCookie();
		expect(attr).not.toBeNull();
		expect(attr![attr!.length - 1]).toMatchObject({ oppref: 'xyz789' });
	});

	it('does NOT forward oppref when utm_source is not openai/chatgpt', () => {
		setLocation({ search: '?utm_source=google&oppref=abc123' });
		setReferrer('https://www.google.com/');

		renderHook(() => useAttribution());

		const attr = getLastAttrCookie();
		if (attr) {
			const last = attr[attr.length - 1];
			expect(last).not.toHaveProperty('oppref');
		}
	});

	it('does NOT set oppref when it is absent from the URL', () => {
		setLocation({ search: '?utm_source=openai' });
		setReferrer('');

		renderHook(() => useAttribution());

		const attr = getLastAttrCookie();
		expect(attr).not.toBeNull();
		const last = attr![attr!.length - 1];
		expect(last).not.toHaveProperty('oppref');
	});

	it('does NOT set oppref when there are no relevant params at all', () => {
		setLocation({ search: '' });
		setReferrer('');

		renderHook(() => useAttribution());

		const attr = getLastAttrCookie();
		if (attr) {
			const last = attr[attr.length - 1];
			expect(last).not.toHaveProperty('oppref');
		}
	});

	it('preserves the exact oppref value from the URL (no transformation)', () => {
		const rawValue = 'OpenAI-Campaign-2026';
		setLocation({
			search: `?utm_source=openai&oppref=${rawValue}`,
		});
		setReferrer('');

		renderHook(() => useAttribution());

		const attr = getLastAttrCookie();
		expect(attr).not.toBeNull();
		expect(attr![attr!.length - 1]).toMatchObject({ oppref: rawValue });
	});

	it('does NOT set oppref when on blacklisted route (e.g., /book/)', () => {
		setLocation({
			href: 'https://www.headout.com/en/book/123/?utm_source=openai&oppref=abc123',
			pathname: '/en/book/123/',
			search: '?utm_source=openai&oppref=abc123',
		});
		setReferrer('');

		renderHook(() => useAttribution());

		const attr = getLastAttrCookie();
		// No cookie should be set at all because of early return
		expect(attr).toBeNull();
	});

	it('sets ci and oppref together for utm_source=openai campaign traffic', () => {
		setLocation({ search: '?utm_source=openai&ci=13&oppref=partner42' });
		setReferrer('');

		renderHook(() => useAttribution());

		const attr = getLastAttrCookie();
		expect(attr).not.toBeNull();
		const last = attr![attr!.length - 1];
		expect(last).toMatchObject({ ci: '13', oppref: 'partner42' });
	});

	// Regression: referrer-based detection was intentionally removed.
	it('does NOT set oppref for chatgpt.com referrer without utm_source', () => {
		setLocation({ search: '' });
		setReferrer('https://chatgpt.com/share/abc');

		renderHook(() => useAttribution());

		const attr = getLastAttrCookie();
		if (attr) {
			const last = attr[attr.length - 1];
			expect(last).not.toHaveProperty('oppref');
		}
	});

	// Regression: source-param detection was intentionally removed.
	it('does NOT set oppref for ?source=openai without utm_source', () => {
		setLocation({ search: '?source=openai' });
		setReferrer('');

		renderHook(() => useAttribution());

		const attr = getLastAttrCookie();
		if (attr) {
			const last = attr[attr.length - 1];
			expect(last).not.toHaveProperty('oppref');
		}
	});
});
