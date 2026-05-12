import { resolveRuntimeIntlConfig } from './resolveRuntimeIntlConfig';
import type { TIntlMessages } from './types';

const EN_MESSAGES = {
	FT_EXP_PROVIDERS: 'Experience providers',
} as TIntlMessages;

describe('resolveRuntimeIntlConfig', () => {
	it('uses page messages when the page ships a non-empty bundle', () => {
		const messageCache: Record<string, TIntlMessages> = {};

		expect(
			resolveRuntimeIntlConfig({
				pageMessages: EN_MESSAGES,
				pageLang: 'en',
				routerLang: undefined,
				storeLang: 'en',
				messageCache,
			}),
		).toEqual({
			lang: 'en',
			messages: EN_MESSAGES,
		});
		expect(messageCache.en).toBe(EN_MESSAGES);
	});

	it('reuses the last non-empty bundle for same-language SPA transitions', () => {
		const messageCache: Record<string, TIntlMessages> = {
			en: EN_MESSAGES,
		};

		expect(
			resolveRuntimeIntlConfig({
				pageMessages: {} as TIntlMessages,
				pageLang: 'en',
				routerLang: undefined,
				storeLang: 'en',
				messageCache,
			}),
		).toEqual({
			lang: 'en',
			messages: EN_MESSAGES,
		});
	});

	it('falls back to an empty bundle when no cached bundle exists for the locale', () => {
		const messageCache: Record<string, TIntlMessages> = {};

		expect(
			resolveRuntimeIntlConfig({
				pageMessages: {} as TIntlMessages,
				pageLang: 'fr',
				routerLang: undefined,
				storeLang: 'fr',
				messageCache,
			}),
		).toEqual({
			lang: 'fr',
			messages: {},
		});
	});
});
