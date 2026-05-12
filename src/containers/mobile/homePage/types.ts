import type { TSupportedLanguageCode } from '@headout/espeon/constants/localisation';

/** Resolved app language from `getAppCommonPageProps` / locale selection. */
export type TSupportedLang = TSupportedLanguageCode;

export type THomePageProps = {
	deviceType?: string;
	params?: { lang?: string | string[] };
	lang?: TSupportedLang;
	host?: string;
	helmetFunctions?: Record<string, unknown>;
	location?: { query?: { lang?: string | string[] } };
};
