import { startServerSpan } from 'Utils/serverTrace';

import { DEFAULT_LANG } from 'Constants/constants';

import { localeMessageLoaders } from './messages/localeDynamicImports';
import { OPTIONAL_MESSAGE_NAMESPACES } from './constants';
import type {
	TActiveLanguageCode,
	TIntlMessages,
	TLoadMessagesOptions,
	TLoadMessagesWithNamespacesOptions,
	TOptionalMessageNamespace,
} from './types';

export { OPTIONAL_MESSAGE_NAMESPACES };

const commonMessagesCache = new Map<string, TIntlMessages>();
const namespacedMessagesCache = new Map<string, TIntlMessages>();

const tagSpanError = (
	span: ReturnType<typeof startServerSpan>,
	error: unknown,
) => {
	span?.setTag?.('error', error);
};

/**
 * Maps router / Redux / `document.lang` values to a `localeMessageLoaders` key.
 *
 * Handles normalisation (trim, lower-case, underscore → hyphen), Chinese
 * script variants (`zh-hant` / `zh-hans`), and primary-subtag fallback.
 * Falls back to `DEFAULT_LANG` when no match is found.
 */
const isBundledLanguageCode = (lang: string): lang is TActiveLanguageCode =>
	lang in localeMessageLoaders;

const LOCALE_ALIASES: Partial<Record<string, TActiveLanguageCode>> = {
	'zh-cn': 'zh-hans',
	'zh-sg': 'zh-hans',
	'zh-tw': 'zh-hant',
	'zh-hk': 'zh-hant',
	'zh-mo': 'zh-hant',
};

export function normalizeBundledLangKey(
	lang: string | undefined,
): TActiveLanguageCode {
	if (!lang || typeof lang !== 'string') {
		return DEFAULT_LANG;
	}

	const t = lang.trim().toLowerCase().replace(/_/g, '-');

	if (isBundledLanguageCode(t)) {
		return t;
	}

	const alias = LOCALE_ALIASES[t];
	if (alias) {
		return alias;
	}

	const primary = t.split('-')[0];
	if (primary && isBundledLanguageCode(primary)) {
		return primary;
	}

	return DEFAULT_LANG;
}

/**
 * Dynamically imports the full message bundle for the given locale.
 * Use this when all namespaces (including optional ones) are needed.
 */
export const loadMessages = async ({
	lang,
}: TLoadMessagesOptions): Promise<TIntlMessages> => {
	const key = normalizeBundledLangKey(lang);
	const loader =
		localeMessageLoaders[key] ?? localeMessageLoaders[DEFAULT_LANG];
	const span = startServerSpan('i18n.load_messages.import_bundle', {
		'i18n.locale': key,
	});

	try {
		const mod = await loader();
		return (mod as unknown as { default: TIntlMessages }).default ?? mod;
	} catch (error) {
		tagSpanError(span, error);
		throw error;
	} finally {
		span?.finish?.();
	}
};

/**
 * Loads the locale bundle minus the optional namespaces (legal content etc.).
 * Suitable for pages that don't need `TERMS_OF_USE_CONTENT` and similar
 * heavy namespaces — keeps the serialised props payload smaller.
 */
export const loadCommonMessages = async ({
	lang,
}: TLoadMessagesOptions): Promise<TIntlMessages> => {
	const key = normalizeBundledLangKey(lang);
	const cachedMessages = commonMessagesCache.get(key);
	const span = startServerSpan('i18n.load_common_messages', {
		'i18n.locale': key,
		'i18n.cache.hit': Boolean(cachedMessages),
	});

	try {
		if (cachedMessages) {
			return cachedMessages;
		}

		const messages = await loadMessages({ lang: key });
		const commonMessages = omitOptionalNamespacesWithSpan(messages, key);
		commonMessagesCache.set(key, commonMessages);
		return commonMessages;
	} catch (error) {
		tagSpanError(span, error);
		throw error;
	} finally {
		span?.finish?.();
	}
};

/**
 * Loads the common messages plus any explicitly requested optional namespaces.
 * Namespaces not present in the bundle are silently skipped.
 *
 * @example
 * const messages = await loadMessagesWithNamespaces({
 *   lang: 'fr',
 *   includeOptionalNamespaces: ['PRIVACY_POLICY_CONTENT'],
 * });
 */
export const loadMessagesWithNamespaces = async ({
	lang,
	includeOptionalNamespaces = [],
}: TLoadMessagesWithNamespacesOptions): Promise<TIntlMessages> => {
	const key = normalizeBundledLangKey(lang);
	const namespaceSet = new Set(includeOptionalNamespaces);
	const namespaceKey = Array.from(namespaceSet).sort().join(',');
	const cacheKey = `${key}:${namespaceKey}`;
	const cachedMessages = namespacedMessagesCache.get(cacheKey);
	const span = startServerSpan('i18n.load_messages_with_namespaces', {
		'i18n.locale': key,
		'i18n.cache.hit': Boolean(cachedMessages),
		'i18n.namespace_count': includeOptionalNamespaces.length,
	});

	try {
		if (cachedMessages) {
			return cachedMessages;
		}

		const fullMessages = await loadMessages({ lang: key });
		let commonMessages = commonMessagesCache.get(key);
		if (!commonMessages) {
			commonMessages = omitOptionalNamespacesWithSpan(fullMessages, key);
			commonMessagesCache.set(key, commonMessages);
		}

		const messagesWithNamespaces = mergeOptionalNamespacesWithSpan({
			commonMessages,
			fullMessages,
			key,
			namespaces: includeOptionalNamespaces,
		});
		namespacedMessagesCache.set(cacheKey, messagesWithNamespaces);
		return messagesWithNamespaces;
	} catch (error) {
		tagSpanError(span, error);
		throw error;
	} finally {
		span?.finish?.();
	}
};

export const clearMessageLoaderCachesForTests = () => {
	commonMessagesCache.clear();
	namespacedMessagesCache.clear();
};

const omitMessageNamespaces = (
	messages: TIntlMessages,
	namespaces: readonly string[],
): TIntlMessages => {
	const nextMessages = { ...messages };
	namespaces.forEach(namespace => {
		delete nextMessages[namespace];
	});

	return nextMessages;
};

const omitOptionalNamespacesWithSpan = (
	messages: TIntlMessages,
	key: TActiveLanguageCode,
) => {
	const span = startServerSpan('i18n.omit_optional_namespaces', {
		'i18n.locale': key,
		'i18n.optional_namespace_count': OPTIONAL_MESSAGE_NAMESPACES.length,
	});

	try {
		return omitMessageNamespaces(messages, OPTIONAL_MESSAGE_NAMESPACES);
	} catch (error) {
		tagSpanError(span, error);
		throw error;
	} finally {
		span?.finish?.();
	}
};

const mergeOptionalNamespacesWithSpan = ({
	commonMessages,
	fullMessages,
	key,
	namespaces,
}: {
	commonMessages: TIntlMessages;
	fullMessages: TIntlMessages;
	key: TActiveLanguageCode;
	namespaces: readonly TOptionalMessageNamespace[];
}) => {
	const span = startServerSpan('i18n.merge_optional_namespaces', {
		'i18n.locale': key,
		'i18n.namespace_count': namespaces.length,
	});

	try {
		const messagesWithNamespaces = { ...commonMessages };
		namespaces.forEach(namespace => {
			if (namespace in fullMessages) {
				messagesWithNamespaces[namespace] = fullMessages[namespace];
			}
		});
		return messagesWithNamespaces;
	} catch (error) {
		tagSpanError(span, error);
		throw error;
	} finally {
		span?.finish?.();
	}
};
