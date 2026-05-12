import { intlAdapter } from './intlAdapter';
import type { TIntlMessages } from './types';

describe('intlAdapter', () => {
	it('uses explicit messages when provided', () => {
		expect(
			intlAdapter({
				messages: {
					PPD_FREE_CANCEL: 'Free cancellation',
				} as TIntlMessages,
			}).t('PPD_FREE_CANCEL' as never),
		).toBe('Free cancellation');
	});

	it('degrades to the key when given an empty options object', () => {
		expect(intlAdapter({}).t('PPD_FREE_CANCEL' as never)).toBe(
			'PPD_FREE_CANCEL',
		);
	});
});
