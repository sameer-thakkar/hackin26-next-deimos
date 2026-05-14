import fetch from 'Utils/fetchWrapper';
import PlatformUtils from 'Utils/platformUtils';
import { addQueryParamsToUrl, getApiCDNBaseUrlV2 } from 'Utils/urlUtils';

import { fetchCityById } from './fetchCityById';

jest.mock('Utils/fetchWrapper');
jest.mock('Utils/platformUtils', () => ({
	__esModule: true,
	default: {
		isDesktop: jest.fn(),
	},
}));
jest.mock('Utils/urlUtils');

describe('services/city/fetchCityById', () => {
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
			'https://api.test/api/v3/cities/id/12/?language=en&platform=DESKTOP',
		);
	});

	it('adds DESKTOP platform by default', async () => {
		mockFetch.mockResolvedValueOnce({
			json: async () => ({
				result: {
					city: {
						cityCode: 'DUBAI',
					},
				},
			}),
		} as Response);

		await fetchCityById({
			cityId: 12,
			language: 'en',
		});

		expect(mockAddQueryParamsToUrl).toHaveBeenCalledWith(
			'https://api.test/api/v3/cities/id/12/',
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
						cityCode: 'DUBAI',
					},
				},
			}),
		} as Response);

		await fetchCityById({
			cityId: 12,
			language: 'en',
		});

		expect(mockAddQueryParamsToUrl).toHaveBeenCalledWith(
			'https://api.test/api/v3/cities/id/12/',
			{
				language: 'en',
				platform: 'WEB',
			},
		);
	});
});
