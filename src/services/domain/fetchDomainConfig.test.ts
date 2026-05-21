import fetch from 'Utils/fetchWrapper';

import { CUSTOM_HEADER, HEADOUT_DOMAIN } from 'Constants/constants';

import {
	fetchDomainConfig,
	getDomainConfigRequestOrigin,
} from './fetchDomainConfig';

jest.mock('Utils/fetchWrapper');
jest.mock('Utils/urlUtils', () => ({
	getApiCDNBaseUrlV2: jest.fn(() => 'https://api.test-headout.com'),
}));
jest.mock('Utils/envUtils', () => ({
	...jest.requireActual<typeof import('Utils/envUtils')>('Utils/envUtils'),
	isProductionEnvironment: jest.fn(),
}));

const mockFetch = fetch as jest.MockedFunction<typeof fetch>;
const { isProductionEnvironment } = jest.requireMock('Utils/envUtils') as {
	isProductionEnvironment: jest.Mock;
};

describe('fetchDomainConfig', () => {
	beforeEach(() => {
		jest.clearAllMocks();
		mockFetch.mockResolvedValue({
			json: async () => ({ name: 'Headout' }),
		} as Response);
	});

	it('uses www.headout.com origin for non-production domain config requests', async () => {
		isProductionEnvironment.mockReturnValue(false);

		await fetchDomainConfig({ domain: 'https://www.test-headout.com' });

		expect(
			getDomainConfigRequestOrigin('https://www.test-headout.com'),
		).toBe(`https://${HEADOUT_DOMAIN}`);
		expect(mockFetch).toHaveBeenCalledWith(
			'https://api.test-headout.com/api/domain/',
			expect.objectContaining({
				headers: expect.any(Headers),
			}),
		);

		const requestHeaders = mockFetch.mock.calls[0][1]?.headers as Headers;
		expect(requestHeaders.get(CUSTOM_HEADER.ORIGIN)).toBe(
			`https://${HEADOUT_DOMAIN}`,
		);
	});

	it('uses the request domain origin in production', async () => {
		isProductionEnvironment.mockReturnValue(true);
		const domain = 'https://www.evanevans.headout.com';

		await fetchDomainConfig({ domain });

		const requestHeaders = mockFetch.mock.calls[0][1]?.headers as Headers;
		expect(requestHeaders.get(CUSTOM_HEADER.ORIGIN)).toBe(domain);
		expect(getDomainConfigRequestOrigin(domain)).toBe(domain);
	});
});
