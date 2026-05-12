import type { TIntlAdapter } from 'I18n/types';

import resolveResponse from './resolveResponse';

describe('resolveResponse', () => {
	it('falls back to an English timeout message when intl is absent', async () => {
		const response = {
			ok: false,
			status: 504,
			url: 'https://book.headout.com/test',
		};

		await expect(resolveResponse(response)).rejects.toMatchObject({
			message: 'Request timed out. Please try again.',
			status: 504,
		});
	});

	it('uses the caller-provided intl when present', async () => {
		const intl = {
			t: (key: string) => `translated:${key}`,
		} as unknown as TIntlAdapter;
		const response = {
			ok: false,
			status: 504,
			url: 'https://book.headout.com/test',
		};

		await expect(resolveResponse(response, intl)).rejects.toMatchObject({
			message: 'translated:REQUEST_TIMEOUT_TRY_AGAIN',
			status: 504,
		});
	});
});
