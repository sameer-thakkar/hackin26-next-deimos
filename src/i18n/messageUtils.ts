import type { TIntlMessages, TMessageObject, TMessageValue } from './types';

const isMessageObject = (
	value: TMessageValue | undefined,
): value is TMessageObject =>
	Boolean(value) && typeof value === 'object' && !Array.isArray(value);

export const getMessageByPath = <T = TMessageValue>(
	messages: TIntlMessages,
	path: string,
): T => {
	const resolvedValue = path
		.split('.')
		.reduce<TMessageValue | undefined>((currentValue, currentKey) => {
			if (!currentValue) {
				return undefined;
			}

			if (isMessageObject(currentValue)) {
				return currentValue[currentKey];
			}

			return undefined;
		}, messages);

	if (resolvedValue === undefined) {
		throw new Error(`Missing translation message for path: ${path}`);
	}

	return resolvedValue as T;
};

export const getTemplateMessage = (
	messages: TIntlMessages,
	path: string,
): string => {
	const message = getMessageByPath(messages, path);

	if (typeof message !== 'string') {
		throw new Error(
			`Expected a string template for translation path: ${path}`,
		);
	}

	return message;
};

export const formatLegacyMessage = (
	template: string | null | undefined,
	...values: Array<string | number>
) => {
	const safeTemplate = typeof template === 'string' ? template : '';

	return values.reduce<string>(
		(formattedTemplate, value, index) =>
			formattedTemplate.replaceAll(`{${index}}`, String(value)),
		safeTemplate,
	);
};

export const formatMessageByPath = (
	messages: TIntlMessages,
	path: string,
	...values: Array<string | number>
) => formatLegacyMessage(getTemplateMessage(messages, path), ...values);
