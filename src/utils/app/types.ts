export type TRedirectResult = {
	destination: string;
	permanent: boolean;
	languageCookie?: string;
};

export type TBrowserLanguageRedirectOptions = {
	acceptLanguageHeader?: string | null;
	cookieLang?: string | null;
	isUABot?: boolean;
};
