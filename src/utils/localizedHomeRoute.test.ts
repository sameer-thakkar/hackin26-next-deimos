import { isInvalidLocalizedHomeRoute } from './localizedHomeRoute';

describe('isInvalidLocalizedHomeRoute', () => {
	it('marks one-segment fake localized home routes as invalid', () => {
		expect(
			isInvalidLocalizedHomeRoute({
				pathname: '/edge-observation-deck-tickets/',
				query: { lang: 'edge-observation-deck-tickets' },
			}),
		).toBe(true);
	});

	it('allows valid localized home routes', () => {
		expect(
			isInvalidLocalizedHomeRoute({
				pathname: '/fr/',
				query: { lang: 'fr' },
			}),
		).toBe(false);
	});

	it('does not treat root query params as route params', () => {
		expect(
			isInvalidLocalizedHomeRoute({
				pathname: '/',
				query: { lang: 'edge-observation-deck-tickets' },
			}),
		).toBe(false);
	});
});
