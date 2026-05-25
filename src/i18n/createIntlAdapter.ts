import type { TIntlMessageKey, TIntlMessagePath } from './messageKeyTypes';
import {
	formatLegacyMessage,
	formatMessageByPath,
	getMessageByPath,
	getTemplateMessage,
} from './messageUtils';
import type { TIntlAdapter, TIntlMessages, TTranslationValues } from './types';

const interpolateNamedValues = (template: string, values: TTranslationValues) =>
	// This adapter only handles simple named placeholders like `{name}`.
	// Use FormatJS directly when ICU formatting or plural rules are needed.
	Object.entries(values).reduce(
		(result, [valueKey, value]) =>
			result.replaceAll(`{${valueKey}}`, String(value)),
		template,
	);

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

const translateMessage = <TMessages extends TIntlMessages, TKey extends string>(
	messages: TMessages,
	key: TKey,
	values: TTranslationValues | undefined,
) => {
	const templateMessage = getOptionalTemplateMessage(messages, key);
	if (!templateMessage) return key as string;
	if (!values) return templateMessage;
	return interpolateNamedValues(templateMessage, values);
};

export const createIntlAdapter = <
	TMessages extends TIntlMessages,
	TKey extends string = TIntlMessageKey<TMessages>,
	TPath extends string = TIntlMessagePath<TMessages>,
>(
	messages: TMessages,
): TIntlAdapter<TKey, TPath> => {
	const formatString = (
		template: string,
		...values: Array<string | number>
	) => formatLegacyMessage(template, ...values);

	return {
		t: (key: TKey, values?: TTranslationValues) => {
			try {
				return translateMessage(messages, key, values);
			} catch {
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
