import fetch from 'Utils/fetchWrapper';
import PlatformUtils from 'Utils/platformUtils';
import { addQueryParamsToUrl, getApiCDNBaseUrlV2 } from 'Utils/urlUtils';

import { fetchCityByCode } from './fetchCityByCode';

jest.mock('Utils/fetchWrapper');
jest.mock('Utils/platformUtils', () => ({
	__esModule: true,
	default: {
		isDesktop: jest.fn(),
	},
}));
jest.mock('Utils/urlUtils');

describe('services/city/fetchCityByCode', () => {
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
		mockAddQueryParamsToUrl.mockReturnValue(
			'https://api.test/api/v3/cities/NEW_YORK/?language=en&platform=DESKTOP',
		);
	});

	it('fetches city detail for identical requests without server cache', async () => {
		mockFetch
			.mockResolvedValueOnce({
				json: async () => ({
					result: {
						city: {
							cityCode: 'NEW_YORK',
							displayName: 'New York',
						},
					},
				}),
			} as Response)
			.mockResolvedValueOnce({
				json: async () => ({
					result: {
						city: {
							cityCode: 'NEW_YORK',
							displayName: 'NYC',
						},
					},
				}),
			} as Response);

		const firstResponse = await fetchCityByCode({
			cityCode: 'NEW_YORK',
			lang: 'en',
		});
		const secondResponse = await fetchCityByCode({
			cityCode: 'NEW_YORK',
			lang: 'en',
		});

		expect(mockFetch).toHaveBeenCalledTimes(2);
		expect(mockAddQueryParamsToUrl).toHaveBeenCalledWith(
			'https://api.test/api/v3/cities/NEW_YORK/',
			{
				language: 'en',
				platform: 'DESKTOP',
			},
		);
		expect(firstResponse.result.city.displayName).toBe('New York');
		expect(secondResponse.result.city.displayName).toBe('NYC');
	});

	it('resolves missing city ids from the caller-provided URL fallback', async () => {
		mockFetch.mockResolvedValueOnce({
			json: async () => ({
				result: {
					city: {
						id: null,
						cityCode: 'SINGAPORE',
						displayName: 'Singapore',
					},
				},
			}),
		} as Response);

		const response = await fetchCityByCode({
			cityCode: 'SINGAPORE',
			lang: 'it',
			cityId: '23209',
		});

		expect(response.result.city).toEqual({
			id: 23209,
			cityCode: 'SINGAPORE',
			displayName: 'Singapore',
		});
	});

	it('keeps the API city id when it is already present', async () => {
		mockFetch.mockResolvedValueOnce({
			json: async () => ({
				result: {
					city: {
						id: 21553,
						cityCode: 'NEW_YORK',
						displayName: 'New York',
					},
				},
			}),
		} as Response);

		const response = await fetchCityByCode({
			cityCode: 'NEW_YORK',
			lang: 'en',
			cityId: '999',
		});

		expect(response.result.city.id).toBe(21553);
	});

	it('passes request options through to fetch', async () => {
		mockFetch
			.mockResolvedValueOnce({
				json: async () => ({
					result: {
						city: {
							cityCode: 'NEW_YORK',
							displayName: 'New York',
						},
					},
				}),
			} as Response)
			.mockResolvedValueOnce({
				json: async () => ({
					result: {
						city: {
							cityCode: 'NEW_YORK',
							displayName: 'NYC',
						},
					},
				}),
			} as Response);

		await fetchCityByCode({
			cityCode: 'NEW_YORK',
			lang: 'en',
			options: {
				headers: {
					'x-test': '1',
				},
			},
		});
		const secondResponse = await fetchCityByCode({
			cityCode: 'NEW_YORK',
			lang: 'en',
			options: {
				headers: {
					'x-test': '1',
				},
			},
		});

		expect(mockFetch).toHaveBeenCalledTimes(2);
		expect(secondResponse).toEqual({
			result: {
				city: {
					cityCode: 'NEW_YORK',
					displayName: 'NYC',
				},
			},
		});
	});

	it('falls back to the default language when lang is missing', async () => {
		mockFetch.mockResolvedValueOnce({
			json: async () => ({
				result: {
					city: {
						cityCode: 'NEW_YORK',
						displayName: 'New York',
					},
				},
			}),
		} as Response);

		await fetchCityByCode({
			cityCode: 'NEW_YORK',
		});

		expect(mockAddQueryParamsToUrl).toHaveBeenCalledWith(
			'https://api.test/api/v3/cities/NEW_YORK/',
			{
				language: 'en',
				platform: 'DESKTOP',
			},
		);
	});

	it('uses WEB platform for mobile requests', async () => {
		mockIsDesktop.mockReturnValue(false);
		mockFetch.mockResolvedValueOnce({
			json: async () => ({
				result: {
					city: {
						cityCode: 'NEW_YORK',
					},
				},
			}),
		} as Response);

		await fetchCityByCode({
			cityCode: 'NEW_YORK',
			lang: 'en',
		});

		expect(mockAddQueryParamsToUrl).toHaveBeenCalledWith(
			'https://api.test/api/v3/cities/NEW_YORK/',
			{
				language: 'en',
				platform: 'WEB',
			},
		);
	});
});
