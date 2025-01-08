export const getBaseUrl = () => process.env.NEXT_PUBLIC_BASE_URL;

export const getApiCDNBaseUrlV2 = () => {
	// TODO: fix for distribution partners.
	// if (getUserProfileType(state) === UserProfileTypes.DISTRIBUTION_PARTNER) {
	// 	return getApiBaseUrl();
	// }

	return process.env.NEXT_PUBLIC_API_CDN_BASE_URL_DEIMOS;
};

export const doesPathContainsString = ({
	path,
	stringToCheck,
}: {
	path: string;
	stringToCheck: string;
}) => path.includes(stringToCheck);

export const getSEOLanguageLabel = (lang: string) => {
	const langInLowerCase = lang.toLowerCase();
	if (/zh[-_]hans/.test(langInLowerCase)) return 'zh-Hans';
	if (/zh[-_]hant/.test(langInLowerCase)) return 'zh-Hant';

	return langInLowerCase;
};

export const getFaviconUrl = (
	size: '192x192' | '144x144' | '96x96' | '48x48' | '32x32' | '16x16',
) => {
	return `https://www.headout.com/static/favicons/favicon-${size}.png`;
};

export const appendQueryParam = (
	urlString: string,
	key: string,
	value: string,
) => {
	try {
		const url = new URL(urlString);

		url.searchParams.append(key, value);

		return url.toString();
	} catch (error) {
		// eslint-disable-next-line no-console
		console.error('Invalid URL provided:', error);
	}
};
