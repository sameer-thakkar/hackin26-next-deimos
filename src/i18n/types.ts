import type { localeMessageLoaders } from './messages/localeDynamicImports';
import type { OPTIONAL_MESSAGE_NAMESPACES } from './constants';
import type { TIntlMessageKey, TIntlMessagePath } from './messageKeyTypes';

export type TOptionalMessageNamespace =
	(typeof OPTIONAL_MESSAGE_NAMESPACES)[number];

export type TActiveLanguageCode = keyof typeof localeMessageLoaders;

/** Options accepted by `loadMessages` and `loadCommonMessages`. */
export type TLoadMessagesOptions = {
	lang: string;
};

/** Options accepted by `loadMessagesWithNamespaces`. */
export type TLoadMessagesWithNamespacesOptions = TLoadMessagesOptions & {
	/** Additional optional namespaces to include alongside common messages. */
	includeOptionalNamespaces?: readonly TOptionalMessageNamespace[];
};

export type TMessagePrimitive = string | number | boolean | null;

export type TMessageValue =
	| TMessagePrimitive
	| TMessageObject
	| TMessageValue[];

export type TMessageObject = {
	[key: string]: TMessageValue;
};

export type TIntlMessages = TMessageObject;

export type TTranslationValues = Record<
	string,
	string | number | boolean | Date
>;

export type TTemplateValue = string | number;

export type TTranslateFn<TKey extends string = string> = (
	key: TKey,
	values?: TTranslationValues,
) => string;

export type TFormatStringFn = (
	template: string,
	...values: TTemplateValue[]
) => string;

export type TFormatMessageFn<TKey extends string = string> = (
	key: TKey,
	...values: TTemplateValue[]
) => string;

export type TIntlAdapter<
	TKey extends string = TIntlMessageKey,
	TPath extends string = TIntlMessagePath,
> = {
	t: TTranslateFn<TKey>;
	getMessage: <T = TMessageValue>(key: TPath) => T;
	getTemplate: (key: TKey) => string;
	formatString: TFormatStringFn;
	formatMessage: TFormatMessageFn<TKey>;
	formatTemplate: TFormatStringFn;
};
