import { getHumanReadableStringFromSanitizedIdentifier } from './stringUtils';

describe('getHumanReadableStringFromSanitizedIdentifier', () => {
	it('returns an empty string when the identifier is missing', () => {
		expect(getHumanReadableStringFromSanitizedIdentifier()).toBe('');
	});

	it('formats a sanitized identifier into human-readable text', () => {
		expect(
			getHumanReadableStringFromSanitizedIdentifier('CONTINUE_BOOKING'),
		).toBe('Continue Booking');
	});
});
