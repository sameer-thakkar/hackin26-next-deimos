import { useMemo } from 'react';
import { useMessages, useTranslations } from 'next-intl';
import type { TranslationValues } from 'use-intl';

import { createIntlAdapter } from './createIntlAdapter';
import type { TReferenceIntlMessages } from './messageKeyTypes';
import type { TIntlAdapter, TIntlMessages, TTranslationValues } from './types';

/** `use-intl` omits boolean; map so legacy callers stay type-safe on our adapter. */
function toNextIntlValues(
	values?: TTranslationValues,
): TranslationValues | undefined {
	if (!values) {
		return undefined;
	}
	return Object.fromEntries(
		Object.entries(values).map(([k, v]) => [
			k,
			typeof v === 'boolean' ? String(v) : v,
		]),
	) as TranslationValues;
}

export const useIntlAdapter = (): TIntlAdapter => {
	const translate = useTranslations();
	const messages = useMessages() as TReferenceIntlMessages;

	return useMemo(
		() =>
			createIntlAdapter(messages as unknown as TIntlMessages, {
				translate: (key, values) =>
					translate(key, toNextIntlValues(values)),
			}),
		[messages, translate],
	);
};
