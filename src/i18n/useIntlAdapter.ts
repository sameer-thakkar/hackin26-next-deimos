import { useMemo } from 'react';
import { useMessages } from 'next-intl';

import { createIntlAdapter } from './createIntlAdapter';
import type { TReferenceIntlMessages } from './messageKeyTypes';
import type { TIntlAdapter, TIntlMessages } from './types';

export const useIntlAdapter = (): TIntlAdapter => {
	const messages = useMessages() as TReferenceIntlMessages;

	return useMemo(
		() => createIntlAdapter(messages as unknown as TIntlMessages),
		[messages],
	);
};
