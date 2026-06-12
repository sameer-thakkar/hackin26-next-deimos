import Router from 'next/router';
import MockDate from 'mockdate';

import {
	appendQueryValueToURL,
	getCouponCodeFromUrl,
	getDateFromUrl,
	getLocationObjectFromRouter,
	getPaxFromUrl,
	getPayloadPreviewRedirectQueryParams,
	getSanitizedTourPaxQuery,
	getTimeFromUrl,
	getTourDateFromUrl,
	getTourFromUrl,
	getVariantFromUrl,
	isQueryValid,
	pushPageQuery,
	replacePageQuery,
} from './urlUtils';

jest.mock('next/router', () => ({
	__esModule: true,
	default: {
		asPath: '/',
		pathname: '/',
		query: {},
		push: jest.fn(),
		replace: jest.fn(),
		router: {
			state: {
				asPath: '/',
				query: {},
			},
			get asPath() {
				return this.state.asPath;
			},
			get query() {
				return this.state.query;
			},
		},
	},
}));

const getLocationObject = ({
	date = '2024-03-14',
	time = '13:10:00"',
	tourId = '46563',
	variantId = '46852',
	pax = 'pax.adult=3&pax.child=1&pax.infant=2',
	couponCode = 'GIVEME5',
}: {
	date?: string;
	time?: string;
	tourId?: string;
	variantId?: string;
	pax?: string;
	couponCode?: string;
}) => ({
	pathname: '/book/[id]',
	query: {
		date,
		time,
		tourId,
		variantId,
		id: '7148',
		slug: ['select'],
	},
	asPath: `/book/7148/select/?date=${date}&time=${time}&tourId=${tourId}&variantId=${variantId}&${pax}&couponCode=${couponCode}`,
	search: `?date=${date}&time=${time}&tourId=${tourId}&variantId=${variantId}&${pax}&couponCode=${couponCode}`,
	href: '/book/7148/select/',
});

describe('test urlUtils', () => {
	beforeEach(() => {
		jest.clearAllMocks();
	});

	afterEach(() => {
		MockDate.reset();
		jest.restoreAllMocks();
	});

	it('util > isQueryValid', () => {
		expect(isQueryValid({ date: '2024-03-15' }, 'date')).toBeTruthy();
		expect(isQueryValid({ date: '2024-03-15' }, 'time')).toBeFalsy();
		expect(isQueryValid({ date: ['2024-03-15'] }, 'date')).toBeFalsy();
		expect(isQueryValid({ date: null }, 'date')).toBeFalsy();
	});

	it('util > getLocationObjectFromRouter', () => {
		let query: Record<string, any> = {
			id: '7148',
		};
		let pathname = '/book/[id]';
		let asPath = '/book/7148/select';

		let expected: Record<string, any> = {
			query: {
				id: '7148',
			},
			pathname: '/book/[id]',
			asPath: '/book/7148/select',
			search: '',
			href: '/book/7148/select',
		};
		expect(getLocationObjectFromRouter(query, pathname, asPath)).toEqual(
			expected,
		);

		query = {
			date: '2024-03-15',
			time: '12:50:00',
			tourId: '46563',
			variantId: '46852',
			id: '7148',
			slug: ['select'],
		};
		asPath =
			'/book/7148/select/?date=2024-03-15&time=12%3A50%3A00&tourId=46563&variantId=46852';
		expected = {
			pathname,
			query,
			asPath,
			search: '?date=2024-03-15&time=12%3A50%3A00&tourId=46563&variantId=46852',
			href: '/book/7148/select/',
		};
		expect(getLocationObjectFromRouter(query, pathname, asPath)).toEqual(
			expected,
		);
	});

	it('util > appendQueryValueToURL', () => {
		expect(appendQueryValueToURL('/path/', 'ref', 'search')).toBe(
			'/path/?ref=search',
		);
		expect(appendQueryValueToURL('/path?q=foo', 'ref', 'search')).toBe(
			'/path?q=foo&ref=search',
		);
		expect(
			appendQueryValueToURL('/path/', 'sq', 'Boat tours & cruises'),
		).toBe('/path/?sq=Boat%20tours%20%26%20cruises');
		expect(appendQueryValueToURL('', 'ref', 'search')).toBe('');
		expect(
			appendQueryValueToURL(undefined, 'ref', 'search'),
		).toBeUndefined();
		expect(appendQueryValueToURL(null, 'ref', 'search')).toBeNull();
	});

	describe('page query navigation helpers', () => {
		const productPath =
			'/en/london-theatre-tickets/lion-king-tickets-e-3023';

		beforeEach(() => {
			Object.assign(Router, {
				asPath: `${productPath}?date=2026-06-01`,
				pathname: '/[lang]/tour/[id]',
				query: {
					id: '3023',
					lang: 'en',
					date: '2026-06-01',
				},
			});
			Object.assign((Router.router as any).state, {
				asPath: `${productPath}?date=2026-06-01`,
				query: {
					id: '3023',
					lang: 'en',
					date: '2026-06-01',
				},
			});

			window.location.href = `http://localhost${productPath}?date=2026-06-01`;
		});

		it('util > replacePageQuery syncs query state without starting a Next route transition', () => {
			const replaceSpy = jest
				.spyOn(Router, 'replace')
				.mockResolvedValue(true);
			const replaceStateSpy = jest.spyOn(window.history, 'replaceState');

			replacePageQuery(
				{ date: '2026-06-02', time: '19:30:00' },
				false,
				{},
			);

			expect(replaceSpy).not.toHaveBeenCalled();
			expect(replaceStateSpy).toHaveBeenCalledWith(
				{
					as: `${productPath}?date=2026-06-02&time=19%3A30%3A00`,
					options: {
						shallow: true,
					},
					url: '/[lang]/tour/[id]?date=2026-06-02&id=3023&lang=en&time=19%3A30%3A00',
					__N: true,
				},
				'',
				`${productPath}?date=2026-06-02&time=19%3A30%3A00`,
			);
			expect(Router.router?.asPath).toBe(
				`${productPath}?date=2026-06-02&time=19%3A30%3A00`,
			);
			expect(Router.router?.query).toEqual({
				date: '2026-06-02',
				id: '3023',
				lang: 'en',
				time: '19:30:00',
			});
		});

		it('util > replacePageQuery can refresh page data without shallow routing', () => {
			const replaceSpy = jest
				.spyOn(Router, 'replace')
				.mockResolvedValue(true);

			replacePageQuery({ date: '2026-06-02' }, true, {});

			expect(replaceSpy).toHaveBeenCalledWith(
				`${productPath}?date=2026-06-02`,
			);
		});

		it('util > pushPageQuery preserves current query without starting a Next route transition', () => {
			const pushSpy = jest.spyOn(Router, 'push').mockResolvedValue(true);
			const pushStateSpy = jest.spyOn(window.history, 'pushState');

			pushPageQuery({ time: '20:00:00' }, false, {});

			expect(pushSpy).not.toHaveBeenCalled();
			expect(pushStateSpy).toHaveBeenCalledWith(
				{
					as: `${productPath}?date=2026-06-01&time=20%3A00%3A00`,
					options: {
						shallow: true,
					},
					url: '/[lang]/tour/[id]?date=2026-06-01&id=3023&lang=en&time=20%3A00%3A00',
					__N: true,
				},
				'',
				`${productPath}?date=2026-06-01&time=20%3A00%3A00`,
			);
			expect(Router.router?.asPath).toBe(
				`${productPath}?date=2026-06-01&time=20%3A00%3A00`,
			);
			expect(Router.router?.query).toEqual({
				date: '2026-06-01',
				id: '3023',
				lang: 'en',
				time: '20:00:00',
			});
		});

		it('util > pushPageQuery can refresh page data without shallow routing', () => {
			const pushSpy = jest.spyOn(Router, 'push').mockResolvedValue(true);

			pushPageQuery({ time: '20:00:00' }, true, {});

			expect(pushSpy).toHaveBeenCalledWith(
				`${productPath}?date=2026-06-01&time=20%3A00%3A00`,
			);
		});
	});

	it('util > getDateFromUrl', () => {
		MockDate.set('2024-03-14');

		expect(
			getDateFromUrl(getLocationObject({ date: '2024-03-15' })),
		).toEqual('2024-03-15');
		expect(getDateFromUrl(getLocationObject({ date: '' }))).toEqual(null);
		// past
		expect(
			getDateFromUrl(getLocationObject({ date: '2024-03-11' })),
		).toEqual(null);
		// invalid
		expect(
			getDateFromUrl(getLocationObject({ date: '15-03-2024' })),
		).toEqual(null);
	});

	it('util > getTimeFromUrl', () => {
		expect(
			getTimeFromUrl(getLocationObject({ time: 'FLEXIBLE_START_TIME' })),
		).toEqual('FLEXIBLE_START_TIME');

		expect(getTimeFromUrl(getLocationObject({ time: '13:10:00' }))).toEqual(
			'13:10:00',
		);
		expect(getTimeFromUrl(getLocationObject({ time: '13:10' }))).toEqual(
			'13:10:00',
		);
		expect(getTimeFromUrl(getLocationObject({ time: '' }))).toEqual(null);
	});

	it('util > getTourFromUrl', () => {
		expect(getTourFromUrl(getLocationObject({ tourId: '46563' }))).toEqual(
			'46563',
		);

		expect(getTourFromUrl(getLocationObject({ tourId: '' }))).toEqual(null);
	});

	it('util > getVariantFromUrl', () => {
		expect(
			getVariantFromUrl(getLocationObject({ variantId: '46852' })),
		).toEqual('46852');
		expect(getVariantFromUrl(getLocationObject({ variantId: '' }))).toEqual(
			null,
		);
	});

	it('util > getPaxFromUrl', () => {
		expect(getPaxFromUrl(getLocationObject({}))).toEqual({
			adult: 3,
			child: 1,
			infant: 2,
		});
		expect(getPaxFromUrl(getLocationObject({ pax: '' }))).toEqual({});

		expect(
			getPaxFromUrl(
				getLocationObject({ pax: 'adult=3&pax.child=1&pax.infant=2' }),
			),
		).toEqual({
			child: 1,
			infant: 2,
		});
		expect(
			getPaxFromUrl(
				getLocationObject({
					pax: 'pax.adult=three&paxchild=1&pax.infant=2',
				}),
			),
		).toEqual({
			infant: 2,
		});
	});

	it('util > getCouponCodeFromUrl', () => {
		expect(
			getCouponCodeFromUrl(getLocationObject({ couponCode: 'GIVEME5' })),
		).toEqual('GIVEME5');
		expect(
			getCouponCodeFromUrl(getLocationObject({ couponCode: '' })),
		).toEqual(null);
	});

	it('util > getTourDateFromUrl', () => {
		MockDate.set('2024-03-14');
		let search = `date.111=2024-03-15`;
		expect(getTourDateFromUrl({ search }, 111)).toEqual('2024-03-15');
		expect(getTourDateFromUrl({ search }, 222)).toEqual(null);
		// past
		search = `date.111=2024-03-12`;
		expect(getTourDateFromUrl({ search }, 111)).toEqual(null);
	});

	it('util > getSanitizedTourPaxQuery', () => {
		expect(
			getSanitizedTourPaxQuery(
				{ groupSize: 0, selectionMap: { ADULT: 2, CHILD: 3 } },
				'26849',
			),
		).toEqual({
			'pax.adult.26849': 2,
			'pax.child.26849': 3,
		});
		expect(
			getSanitizedTourPaxQuery(
				{ groupSize: 3, selectionMap: {} },
				'26849',
			),
		).toEqual({
			'pax.groupSize.26849': 3,
		});
		expect(
			getSanitizedTourPaxQuery(
				{ groupSize: 0, selectionMap: {} },
				'26849',
			),
		).toEqual({});
	});

	describe('getPayloadPreviewRedirectQueryParams', () => {
		it('should extract bypassCache and payloadPreview params', () => {
			const query = {
				bypassCache: 'something',
				payloadPreview: 'true',
				otherParam: 'ignored',
			};
			const result = getPayloadPreviewRedirectQueryParams(query);
			expect(result).toEqual({
				bypassCache: 'something',
				payloadPreview: 'true',
			});
		});

		it('should only include bypassCache if present', () => {
			const query = {
				bypassCache: 'test',
			};
			const result = getPayloadPreviewRedirectQueryParams(query);
			expect(result).toEqual({
				bypassCache: 'test',
			});
		});

		it('should only include payloadPreview if present', () => {
			const query = {
				payloadPreview: 'false',
			};
			const result = getPayloadPreviewRedirectQueryParams(query);
			expect(result).toEqual({
				payloadPreview: 'false',
			});
		});

		it('should return empty object when neither param is present', () => {
			const query = {
				otherParam: 'value',
			};
			const result = getPayloadPreviewRedirectQueryParams(query);
			expect(result).toEqual({});
		});

		it('should ignore non-string values', () => {
			const query = {
				bypassCache: ['array', 'value'],
				payloadPreview: 'true',
			};
			const result = getPayloadPreviewRedirectQueryParams(query);
			expect(result).toEqual({
				payloadPreview: 'true',
			});
		});

		it('should handle empty query object', () => {
			const query = {};
			const result = getPayloadPreviewRedirectQueryParams(query);
			expect(result).toEqual({});
		});
	});
});
