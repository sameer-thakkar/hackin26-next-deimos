import type { TIntlMessageKey, TIntlMessagePath } from './messageKeyTypes';
import {
	formatLegacyMessage,
	formatMessageByPath,
	getMessageByPath,
	getTemplateMessage,
} from './messageUtils';
import type {
	TIntlAdapter,
	TIntlMessages,
	TTranslateFn,
	TTranslationValues,
} from './types';

type TCreateIntlAdapterOptions<TKey extends string = string> = {
	translate?: TTranslateFn<TKey>;
};

const LEGACY_POSITIONAL_PLACEHOLDER_REGEX = /\{\d+\}/;

const interpolateNamedValues = (
	template: string,
	values?: TTranslationValues,
) => {
	if (!values) {
		return template;
	}

	return Object.entries(values).reduce(
		(result, [valueKey, value]) =>
			result.replaceAll(`{${valueKey}}`, String(value)),
		template,
	);
};

const hasLegacyPositionalPlaceholders = (template: string | undefined) =>
	Boolean(template && LEGACY_POSITIONAL_PLACEHOLDER_REGEX.test(template));

const getOptionalTemplateMessage = <
	TMessages extends TIntlMessages,
	TKey extends string,
>(
	messages: TMessages,
	key: TKey,
) => {
	try {
		return getTemplateMessage(messages, key);
	} catch {
		return undefined;
	}
};

const getFallbackTranslation = (
	key: string,
	templateMessage: string | undefined,
	values?: TTranslationValues,
) => (templateMessage ? interpolateNamedValues(templateMessage, values) : key);

const translateMessage = <TMessages extends TIntlMessages, TKey extends string>(
	messages: TMessages,
	key: TKey,
	values: TTranslationValues | undefined,
	translate?: TTranslateFn<TKey>,
) => {
	const templateMessage = getOptionalTemplateMessage(messages, key);

	// Some legacy catalogs still use positional placeholders like `{0}`.
	// `next-intl` expects named placeholders and throws formatting errors
	// for these strings, while many existing callers rely on receiving the
	// raw template (e.g. passing "{0}% off" to downstream formatters).
	if (hasLegacyPositionalPlaceholders(templateMessage)) {
		return interpolateNamedValues(templateMessage!, values);
	}

	// Prefer next-intl's `translate` first: `useMessages()` can lag behind the
	// provider on a render, and the catalog must match SSR + hydration.
	if (translate) {
		try {
			return (
				translate(key, values) ??
				getFallbackTranslation(key, templateMessage, values)
			);
		} catch {
			return getFallbackTranslation(key, templateMessage, values);
		}
	}

	return getFallbackTranslation(
		key,
		templateMessage ?? getTemplateMessage(messages, key),
		values,
	);
};

export const createIntlAdapter = <
	TMessages extends TIntlMessages,
	TKey extends string = TIntlMessageKey<TMessages>,
	TPath extends string = TIntlMessagePath<TMessages>,
>(
	messages: TMessages,
	options?: TCreateIntlAdapterOptions<TKey>,
): TIntlAdapter<TKey, TPath> => {
	const formatString = (
		template: string,
		...values: Array<string | number>
	) => formatLegacyMessage(template, ...values);

	return {
		t: (key: TKey, values?: TTranslationValues) => {
			try {
				return translateMessage(
					messages,
					key,
					values,
					options?.translate,
				);
			} catch {
				// Degrade gracefully when the message cache hasn't been primed
				// (e.g. error pages where loadCommonData did not complete).
				return key as string;
			}
		},
		getMessage: <T>(key: TPath) => {
			try {
				return getMessageByPath<T>(messages, key);
			} catch {
				return key as unknown as T;
			}
		},
		getTemplate: (key: TKey) => {
			try {
				return getTemplateMessage(messages, key);
			} catch {
				return key as string;
			}
		},
		formatString,
		formatMessage: (key: TKey, ...values: Array<string | number>) => {
			try {
				return formatMessageByPath(messages, key, ...values);
			} catch {
				return key as string;
			}
		},
		formatTemplate: formatString,
	};
};
