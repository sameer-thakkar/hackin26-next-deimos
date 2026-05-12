import fetch from 'Utils/fetchWrapper';
import { addQueryParamsToUrl, getApiCDNBaseUrlV2 } from 'Utils/urlUtils';

import { fetchCityPageSections } from './fetchCityPageSections';

jest.mock('Utils/fetchWrapper');
jest.mock('Utils/urlUtils');

describe('services/sections/fetchCityPageSections', () => {
	const mockFetch = fetch as jest.MockedFunction<typeof fetch>;
	const mockAddQueryParamsToUrl = addQueryParamsToUrl as jest.MockedFunction<
		typeof addQueryParamsToUrl
	>;
	const mockGetApiCDNBaseUrlV2 = getApiCDNBaseUrlV2 as jest.MockedFunction<
		typeof getApiCDNBaseUrlV2
	>;

	beforeEach(() => {
		jest.clearAllMocks();
		mockGetApiCDNBaseUrlV2.mockReturnValue('https://api.test');
		mockAddQueryParamsToUrl.mockReturnValue(
			'https://api.test/api/v3/cities/dubai/sections/?language=en&platform=MOBILE_WEB',
		);
	});

	it('fetches city sections for identical requests without server cache', async () => {
		mockFetch
			.mockResolvedValueOnce({
				json: async () => ({
					result: {
						sections: [{ type: 'TOP_COLLECTIONS', heading: 'Top' }],
					},
				}),
			} as Response)
			.mockResolvedValueOnce({
				json: async () => ({
					result: {
						sections: [{ type: 'PRODUCT_LIST' }],
					},
				}),
			} as Response);

		const firstResponse = await fetchCityPageSections(
			'dubai',
			'en',
			'MOBILE_WEB',
			'&currency=USD',
		);
		const secondResponse = await fetchCityPageSections(
			'dubai',
			'en',
			'MOBILE_WEB',
			'&currency=USD',
		);

		expect(mockFetch).toHaveBeenCalledTimes(2);
		expect(mockAddQueryParamsToUrl).toHaveBeenCalledWith(
			'https://api.test/api/v3/cities/dubai/sections/',
			{
				language: 'en',
				platform: 'MOBILE_WEB',
			},
		);
		expect(mockFetch).toHaveBeenCalledWith(
			'https://api.test/api/v3/cities/dubai/sections/?language=en&platform=MOBILE_WEB&currency=USD',
			{},
		);
		expect(firstResponse.result.sections).toEqual([
			{ type: 'TOP_COLLECTIONS', heading: 'Top' },
		]);
		expect(secondResponse.result.sections).toEqual([
			{ type: 'PRODUCT_LIST' },
		]);
	});

	it('passes request options through to fetch', async () => {
		mockFetch
			.mockResolvedValueOnce({
				json: async () => ({
					result: {
						sections: [{ type: 'TOP_COLLECTIONS' }],
					},
				}),
			} as Response)
			.mockResolvedValueOnce({
				json: async () => ({
					result: {
						sections: [{ type: 'PRODUCT_LIST' }],
					},
				}),
			} as Response);

		await fetchCityPageSections('dubai', 'en', 'MOBILE_WEB', '', {
			headers: {
				'x-test': '1',
			},
		});
		const secondResponse = await fetchCityPageSections(
			'dubai',
			'en',
			'MOBILE_WEB',
			'',
			{
				headers: {
					'x-test': '1',
				},
			},
		);

		expect(mockFetch).toHaveBeenCalledTimes(2);
		expect(secondResponse).toEqual({
			result: {
				sections: [{ type: 'PRODUCT_LIST' }],
			},
		});
	});
});
