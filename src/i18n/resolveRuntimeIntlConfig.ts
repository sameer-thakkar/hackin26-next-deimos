import { getFirstValidLocale } from 'Utils/localizationUtils';

import { DEFAULT_LANG } from 'Constants/constants';

import { normalizeBundledLangKey } from './loadMessages';
import type { TIntlMessages } from './types';

type TResolveRuntimeIntlConfigOptions = {
	pageMessages?: TIntlMessages;
	pageLang?: string;
	routerLang?: string;
	storeLang?: string;
	messageCache: Record<string, TIntlMessages>;
};

export const resolveRuntimeIntlConfig = ({
	pageMessages,
	pageLang,
	routerLang,
	storeLang,
	messageCache,
}: TResolveRuntimeIntlConfigOptions) => {
	const safePageMessages = pageMessages ?? ({} as TIntlMessages);
	const hasPageMessages = Object.keys(safePageMessages).length > 0;
	const normalizedPageLang = pageLang
		? normalizeBundledLangKey(pageLang)
		: undefined;

	// During some client-side route transitions, Next.js can briefly render the
	// destination route with `pageProps: {}` even though the route's JSON payload
	// contained a full `messages` bundle. Preserve the last non-empty bundle per
	// locale so `NextIntlClientProvider` always receives a stable messages object.
	const lang =
		hasPageMessages && normalizedPageLang
			? normalizedPageLang
			: normalizeBundledLangKey(
					getFirstValidLocale(
						[pageLang, routerLang, storeLang, DEFAULT_LANG].filter(
							Boolean,
						) as string[],
					) ?? DEFAULT_LANG,
			  );

	if (hasPageMessages && normalizedPageLang) {
		messageCache[normalizedPageLang] = safePageMessages;
	}

	return {
		lang,
		messages: hasPageMessages
			? safePageMessages
			: messageCache[lang] ?? ({} as TIntlMessages),
	};
};
