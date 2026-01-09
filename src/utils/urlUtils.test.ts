import MockDate from 'mockdate';

import {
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
} from './urlUtils';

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
