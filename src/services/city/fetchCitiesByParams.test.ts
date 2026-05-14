import fetch from 'Utils/fetchWrapper';
import PlatformUtils from 'Utils/platformUtils';
import { addQueryParamsToUrl, getApiCDNBaseUrlV2 } from 'Utils/urlUtils';

import { CITY_SORT_TYPE, fetchCitiesByParams } from './fetchCitiesByParams';

jest.mock('Utils/fetchWrapper');
jest.mock('Utils/platformUtils', () => ({
	__esModule: true,
	default: {
		isDesktop: jest.fn(),
	},
}));
jest.mock('Utils/urlUtils');

describe('services/city/fetchCitiesByParams', () => {
	const mockFetch = fetch as jest.MockedFunction<typeof fetch>;
	const mockIsDesktop = PlatformUtils.isDesktop as jest.MockedFunction<
		typeof PlatformUtils.isDesktop
	>;
	const mockAddQueryParamsToUrl = addQueryParamsToUrl as jest.MockedFunction<
		typeof addQueryParamsToUrl
	>;
	const mockGetApiCDNBaseUrlV2 = getApiCDNBaseUrlV2 as jest.MockedFunction<
		typeof getApiCDNBaseUrlV2
	>;

	beforeEach(() => {
		jest.clearAllMocks();
		mockIsDesktop.mockReturnValue(true);
		mockGetApiCDNBaseUrlV2.mockReturnValue('https://api.test');
	});

	it('builds request URL with filter and returns parsed payload', async () => {
		mockAddQueryParamsToUrl.mockReturnValue(
			'https://api.test/api/v3/cities/?limit=100&offset=0&continent=ASIA',
		);
		mockFetch.mockResolvedValueOnce({
			json: async () => ({
				result: {
					cities: {
						items: [
							{ cityCode: 'singapore', discoverable: true },
							{ cityCode: 'sentosa', discoverable: false },
						],
						nextOffset: null,
						total: 2,
					},
				},
			}),
		} as Response);

		const response = await fetchCitiesByParams<{
			cityCode: string;
			discoverable: boolean;
		}>({
			filter: 'ASIA',
		});

		expect(mockGetApiCDNBaseUrlV2).toHaveBeenCalled();
		expect(mockAddQueryParamsToUrl).toHaveBeenCalledWith(
			'https://api.test/api/v3/cities/',
			{
				limit: '100',
				offset: '0',
				continent: 'ASIA',
				platform: 'DESKTOP',
			},
		);
		expect(mockFetch).toHaveBeenCalledWith(
			'https://api.test/api/v3/cities/?limit=100&offset=0&continent=ASIA',
			{},
		);
		expect(response).toEqual({
			cities: [
				{ cityCode: 'singapore', discoverable: true },
				{ cityCode: 'sentosa', discoverable: false },
			],
			discoverableCities: [{ cityCode: 'singapore', discoverable: true }],
			nonDiscoverableCities: [
				{ cityCode: 'sentosa', discoverable: false },
			],
			total: 2,
		});
	});

	it('omits filter params when no filter is provided', async () => {
		mockAddQueryParamsToUrl.mockReturnValue(
			'https://api.test/api/v3/cities/?limit=100&offset=0',
		);
		mockFetch.mockResolvedValueOnce({
			json: async () => ({
				result: {
					cities: {
						items: [{ cityCode: 'paris', discoverable: true }],
						nextOffset: null,
						total: 1,
					},
				},
			}),
		} as Response);

		await fetchCitiesByParams<{ cityCode: string; discoverable: boolean }>(
			{},
		);

		expect(mockAddQueryParamsToUrl).toHaveBeenCalledWith(
			'https://api.test/api/v3/cities/',
			{
				limit: '100',
				offset: '0',
				platform: 'DESKTOP',
			},
		);
	});

	it('passes discoverable filter when provided', async () => {
		mockAddQueryParamsToUrl.mockReturnValue(
			'https://api.test/api/v3/cities/?limit=100&offset=0&discoverable=false',
		);
		mockFetch.mockResolvedValueOnce({
			json: async () => ({
				result: {
					cities: {
						items: [
							{ cityCode: 'unknown-city', discoverable: false },
						],
						nextOffset: null,
						total: 1,
					},
				},
			}),
		} as Response);

		const response = await fetchCitiesByParams<{
			cityCode: string;
			discoverable: boolean;
		}>({
			discoverable: false,
		});

		expect(mockAddQueryParamsToUrl).toHaveBeenCalledWith(
			'https://api.test/api/v3/cities/',
			{
				limit: '100',
				offset: '0',
				discoverable: 'false',
				platform: 'DESKTOP',
			},
		);
		expect(response.discoverableCities).toEqual([]);
		expect(response.nonDiscoverableCities).toEqual([
			{ cityCode: 'unknown-city', discoverable: false },
		]);
	});

	it('passes custom limit and offset and fetches a single page', async () => {
		mockAddQueryParamsToUrl.mockReturnValue(
			'https://api.test/api/v3/cities/?limit=500&offset=20',
		);
		mockFetch.mockResolvedValueOnce({
			json: async () => ({
				result: {
					cities: {
						items: [{ cityCode: 'rome', discoverable: true }],
						total: 427,
					},
				},
			}),
		} as Response);

		const response = await fetchCitiesByParams<{
			cityCode: string;
			discoverable: boolean;
		}>({
			limit: 500,
			offset: 20,
		});

		expect(mockAddQueryParamsToUrl).toHaveBeenCalledWith(
			'https://api.test/api/v3/cities/',
			{
				limit: '500',
				offset: '20',
				platform: 'DESKTOP',
			},
		);
		expect(mockFetch).toHaveBeenCalledTimes(1);
		expect(response.total).toBe(427);
	});

	it('adds sort-type param when sortType is provided', async () => {
		mockAddQueryParamsToUrl.mockReturnValue(
			'https://api.test/api/v3/cities/?limit=100&offset=0&sort-type=FOOTER_CITIES',
		);
		mockFetch.mockResolvedValueOnce({
			json: async () => ({
				result: {
					cities: {
						items: [{ cityCode: 'london', discoverable: true }],
						nextOffset: null,
						total: 1,
					},
				},
			}),
		} as Response);

		await fetchCitiesByParams<{ cityCode: string; discoverable: boolean }>({
			sortType: CITY_SORT_TYPE.FOOTER_CITIES,
		});

		expect(mockAddQueryParamsToUrl).toHaveBeenCalledWith(
			'https://api.test/api/v3/cities/',
			{
				limit: '100',
				offset: '0',
				'sort-type': 'FOOTER_CITIES',
				platform: 'DESKTOP',
			},
		);
	});

	it('fetches city-list responses for identical requests without server cache', async () => {
		mockAddQueryParamsToUrl.mockReturnValue(
			'https://api.test/api/v3/cities/?limit=7&offset=0&discoverable=true&language=en&sort-type=TOP',
		);
		mockFetch
			.mockResolvedValueOnce({
				json: async () => ({
					result: {
						cities: {
							items: [{ cityCode: 'paris', discoverable: true }],
							nextOffset: null,
							total: 1,
						},
					},
				}),
			} as Response)
			.mockResolvedValueOnce({
				json: async () => ({
					result: {
						cities: {
							items: [{ cityCode: 'rome', discoverable: true }],
							nextOffset: null,
							total: 1,
						},
					},
				}),
			} as Response);

		const firstResponse = await fetchCitiesByParams<{
			cityCode: string;
			discoverable: boolean;
		}>({
			discoverable: true,
			language: 'en',
			limit: 7,
			sortType: CITY_SORT_TYPE.TOP,
		});
		const secondResponse = await fetchCitiesByParams<{
			cityCode: string;
			discoverable: boolean;
		}>({
			discoverable: true,
			language: 'en',
			limit: 7,
			sortType: CITY_SORT_TYPE.TOP,
		});

		expect(mockFetch).toHaveBeenCalledTimes(2);
		expect(firstResponse.cities).toEqual([
			{ cityCode: 'paris', discoverable: true },
		]);
		expect(secondResponse.cities).toEqual([
			{ cityCode: 'rome', discoverable: true },
		]);
	});

	it('passes request options through to fetch', async () => {
		mockAddQueryParamsToUrl.mockReturnValue(
			'https://api.test/api/v3/cities/?limit=7&offset=0&language=en&sort-type=TOP',
		);
		mockFetch
			.mockResolvedValueOnce({
				json: async () => ({
					result: {
						cities: {
							items: [{ cityCode: 'paris', discoverable: true }],
							total: 1,
						},
					},
				}),
			} as Response)
			.mockResolvedValueOnce({
				json: async () => ({
					result: {
						cities: {
							items: [{ cityCode: 'rome', discoverable: true }],
							total: 1,
						},
					},
				}),
			} as Response);

		await fetchCitiesByParams<{
			cityCode: string;
			discoverable: boolean;
		}>({
			language: 'en',
			limit: 7,
			options: {
				headers: {
					'x-test': '1',
				},
			},
			sortType: CITY_SORT_TYPE.TOP,
		});
		const secondResponse = await fetchCitiesByParams<{
			cityCode: string;
			discoverable: boolean;
		}>({
			language: 'en',
			limit: 7,
			options: {
				headers: {
					'x-test': '1',
				},
			},
			sortType: CITY_SORT_TYPE.TOP,
		});

		expect(mockFetch).toHaveBeenCalledTimes(2);
		expect(secondResponse.cities).toEqual([
			{ cityCode: 'rome', discoverable: true },
		]);
	});

	it('uses WEB platform for mobile requests', async () => {
		mockIsDesktop.mockReturnValue(false);
		mockAddQueryParamsToUrl.mockReturnValue(
			'https://api.test/api/v3/cities/?limit=100&offset=0&platform=WEB',
		);
		mockFetch.mockResolvedValueOnce({
			json: async () => ({
				result: {
					cities: {
						items: [{ cityCode: 'paris', discoverable: true }],
						total: 1,
					},
				},
			}),
		} as Response);

		await fetchCitiesByParams({
			discoverable: undefined,
		});

		expect(mockAddQueryParamsToUrl).toHaveBeenCalledWith(
			'https://api.test/api/v3/cities/',
			{
				limit: '100',
				offset: '0',
				platform: 'WEB',
			},
		);
	});
});
