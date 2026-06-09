import { getCityPageHref } from './cityUtils';

describe('cityUtils', () => {
	it('uses localized city slugs as hrefs when available', () => {
		expect(
			getCityPageHref({
				city: {
					cityCode: 'SINGAPORE',
					urlSlugs: {
						IT: '/it/cose-da-fare-a-city-singapore/',
					},
				},
				paramLang: 'it',
			}),
		).toBe('/it/cose-da-fare-a-city-singapore/');
	});

	it('falls back to the dynamic city route when a localized slug is unavailable', () => {
		expect(
			getCityPageHref({
				city: {
					cityCode: 'SINGAPORE',
					urlSlugs: {},
				},
				paramLang: 'it',
			}),
		).toBe('/[lang]/cities/[city]?city=singapore&lang=it');
	});
});
