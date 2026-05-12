/**
 * Tests for loadMessages.ts public exports:
 *   - normalizeBundledLangKey
 *   - loadMessages (async)
 */

import {
	clearMessageLoaderCachesForTests,
	loadCommonMessages,
	loadMessages,
	loadMessagesWithNamespaces,
	normalizeBundledLangKey,
	OPTIONAL_MESSAGE_NAMESPACES,
} from './loadMessages';

beforeEach(() => {
	clearMessageLoaderCachesForTests();
});

// ---------------------------------------------------------------------------
// normalizeBundledLangKey
// ---------------------------------------------------------------------------

describe('normalizeBundledLangKey', () => {
	it('passes through a known locale key unchanged', () => {
		expect(normalizeBundledLangKey('en')).toBe('en');
		expect(normalizeBundledLangKey('fr')).toBe('fr');
		expect(normalizeBundledLangKey('de')).toBe('de');
		expect(normalizeBundledLangKey('ja')).toBe('ja');
	});

	it('lowercases and trims the input', () => {
		expect(normalizeBundledLangKey('EN')).toBe('en');
		expect(normalizeBundledLangKey('  FR  ')).toBe('fr');
	});

	it('converts underscores to hyphens before lookup', () => {
		expect(normalizeBundledLangKey('zh_hans')).toBe('zh-hans');
		expect(normalizeBundledLangKey('zh_hant')).toBe('zh-hant');
	});

	it('maps explicit Chinese regional aliases to bundled script locales', () => {
		expect(normalizeBundledLangKey('zh-CN')).toBe('zh-hans');
		expect(normalizeBundledLangKey('zh-SG')).toBe('zh-hans');
		expect(normalizeBundledLangKey('zh-TW')).toBe('zh-hant');
		expect(normalizeBundledLangKey('zh-HK')).toBe('zh-hant');
		expect(normalizeBundledLangKey('zh-MO')).toBe('zh-hant');
	});

	it('passes zh-hant through directly (already a loader key)', () => {
		expect(normalizeBundledLangKey('zh-hant')).toBe('zh-hant');
	});

	it('passes zh-hans through directly (already a loader key)', () => {
		expect(normalizeBundledLangKey('zh-hans')).toBe('zh-hans');
	});

	it('extracts primary subtag for known locales (pt-BR → pt)', () => {
		expect(normalizeBundledLangKey('pt-BR')).toBe('pt');
	});

	it('falls back to DEFAULT_LANG for completely unknown locales', () => {
		expect(normalizeBundledLangKey('xx-unknown')).toBe('en');
	});

	it('falls back to DEFAULT_LANG for undefined', () => {
		expect(normalizeBundledLangKey(undefined)).toBe('en');
	});

	it('falls back to DEFAULT_LANG for empty string', () => {
		expect(normalizeBundledLangKey('')).toBe('en');
	});
});

describe('loadMessages', () => {
	it('loads messages for a valid locale', async () => {
		const messages = await loadMessages({ lang: 'en' });
		expect(messages).toBeDefined();
		expect(Object.keys(messages).length).toBeGreaterThan(0);
	});

	it('keeps the full bundle including optional namespaces', async () => {
		const messages = await loadMessages({ lang: 'en' });

		OPTIONAL_MESSAGE_NAMESPACES.forEach(namespace => {
			expect(messages).toHaveProperty(namespace);
		});
	});

	it('normalizes Chinese regional aliases before loading', async () => {
		const fromAlias = await loadMessages({ lang: 'zh-TW' });
		const fromCanonical = await loadMessages({ lang: 'zh-hant' });
		expect(fromAlias).toStrictEqual(fromCanonical);
	});

	it('falls back to the DEFAULT_LANG bundle for unknown locales', async () => {
		const english = await loadMessages({ lang: 'en' });
		const unknown = await loadMessages({ lang: 'xx-unknown' });
		expect(unknown).toStrictEqual(english);
	});
});

describe('loadCommonMessages', () => {
	it('excludes optional heavy namespaces from common messages', async () => {
		const messages = await loadCommonMessages({ lang: 'en' });

		OPTIONAL_MESSAGE_NAMESPACES.forEach(namespace => {
			expect(messages).not.toHaveProperty(namespace);
		});
		expect(messages).toHaveProperty('BREADCRUMB_HOME');
	});

	it('reuses the trimmed common message bundle for the same normalized locale', async () => {
		const firstLoad = await loadCommonMessages({ lang: 'EN' });
		const secondLoad = await loadCommonMessages({ lang: 'en' });

		expect(secondLoad).toBe(firstLoad);
	});
});

describe('loadMessagesWithNamespaces', () => {
	it('restores requested optional namespaces on top of common messages', async () => {
		const messages = await loadMessagesWithNamespaces({
			lang: 'en',
			includeOptionalNamespaces: [
				'TERMS_OF_USE_CONTENT',
				'GUARANTEE_PAGE',
			],
		});

		expect(messages).toHaveProperty('TERMS_OF_USE_CONTENT');
		expect(messages).toHaveProperty('GUARANTEE_PAGE');
		expect(messages).not.toHaveProperty('PRIOR_TERMS_OF_USE_CONTENT');
		expect(messages).toHaveProperty('BREADCRUMB_HOME');
	});

	it('falls back to DEFAULT_LANG while preserving namespace filtering', async () => {
		const messages = await loadMessagesWithNamespaces({
			lang: 'xx-unknown',
			includeOptionalNamespaces: ['PRIVACY_POLICY_CONTENT'],
		});

		expect(messages).toHaveProperty('PRIVACY_POLICY_CONTENT');
		expect(messages).not.toHaveProperty('TERMS_OF_USE_CONTENT');
	});

	it('reuses requested namespace bundles independent of namespace order', async () => {
		const firstLoad = await loadMessagesWithNamespaces({
			lang: 'en',
			includeOptionalNamespaces: [
				'TERMS_OF_USE_CONTENT',
				'GUARANTEE_PAGE',
			],
		});
		const secondLoad = await loadMessagesWithNamespaces({
			lang: 'EN',
			includeOptionalNamespaces: [
				'GUARANTEE_PAGE',
				'TERMS_OF_USE_CONTENT',
			],
		});

		expect(secondLoad).toBe(firstLoad);
	});
});
