import { createIntlAdapter } from './createIntlAdapter';
import type { TIntlAdapter, TIntlMessages } from './types';

/**
 * Builds an intl adapter from explicit `messages`.
 *
 * Render paths should pass the current adapter from React context or server
 * bootstrap.
 */
export function intlAdapter(options: {
	messages?: TIntlMessages;
}): TIntlAdapter {
	const { messages } = options;
	if (messages !== undefined && Object.keys(messages).length > 0) {
		return createIntlAdapter(messages) as TIntlAdapter;
	}
	return createIntlAdapter({} as TIntlMessages) as TIntlAdapter;
}
