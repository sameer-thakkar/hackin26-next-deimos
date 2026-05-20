import type { GetServerSidePropsContext } from 'next';
import type { TAppLocation } from 'src/types/app/types';

import type { TSupportedLanguageCode } from '@headout/espeon/constants/localisation';

import type { TIntlMessages, TOptionalMessageNamespace } from 'I18n/types';

import type { createServerZustandStore } from '../createServerZustandStore';

export type TCommonServerProps = {
	lang: TSupportedLanguageCode;
	host: string;
	deviceType: string;
	isBot: boolean;
	/**
	 * next-intl calls locale catalogs "messages"; this is the translated
	 * string bundle passed to NextIntlClientProvider.
	 */
	messages: TIntlMessages;
	isCookieBannerShown: boolean;
	clientCookies: Record<string, string>;
	zStore: ReturnType<typeof createServerZustandStore>;
	asPath: string;
	pathname: string;
	initialQuery: Record<string, string | string[] | undefined>;
};

export type TServerRequestContext = {
	ctx: GetServerSidePropsContext;
	req: GetServerSidePropsContext['req'];
	query: GetServerSidePropsContext['query'];
	resolvedUrl: string;
	asPath: string;
	pathname: string;
	cookies: Record<string, string>;
	location: TAppLocation;
	cookieLang: string | undefined;
	paramLang: string | undefined;
	isRewriteFallbackLang: boolean;
	isAffiliateTraffic: boolean;
	cookieHSID: string | undefined;
	host: string;
	userAgent: string;
	isUABot: boolean;
	deviceType: string;
	lang: TSupportedLanguageCode;
	zStore: ReturnType<typeof createServerZustandStore>;
	redirect?: {
		destination: string;
		statusCode: number;
	};
	/**
	 * Loaded next-intl translation catalog. Null until loadCommonData assigns it.
	 */
	messages: TIntlMessages | null;
};

export type TLoadCommonDataOptions = {
	includeOptionalNamespaces?: readonly TOptionalMessageNamespace[];
	skipCookieCityHydration?: boolean;
};
