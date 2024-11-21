import { cookies, headers } from 'next/headers';

import { fetchUserLocationCurrency } from 'Api/currency';
import PlatformUtils from 'Utils/platformUtils';

import {
	COOKIE,
	DEFAULT_LANG,
	DEVICE_TYPE,
	GLOBAL_CITY_CODE,
	HEADER,
} from 'Constants/constants';

export const checkIfBot = () => {
	const headersInstance = headers();
	return headersInstance.get('x-bot') === 'true';
};

export const checkIfDesktop = () => {
	const headersInstance = headers();
	const userAgent = headersInstance.get('user-agent') as string;
	const cfDesktopHeader = headersInstance.get('cloudfront-is-desktop-viewer');
	return cfDesktopHeader === null
		? PlatformUtils.detectDevice(userAgent) === DEVICE_TYPE.DESKTOP
		: cfDesktopHeader === 'true';
};

export const getLanguageCodeFromParams = ({
	languageParam,
}: {
	languageParam: string;
}) => {
	const pageCookies = cookies();
	const query = getQueryFromHeaders();
	const { isFallbackLang } = query;

	const cookieLang = pageCookies.get(COOKIE.CONTENT_LANG)?.value;
	const doesCookieExist = !!cookieLang && cookieLang !== 'null';

	return languageParam !== DEFAULT_LANG
		? languageParam
		: doesCookieExist && isFallbackLang === 'true'
		? cookieLang
		: DEFAULT_LANG;
};

export const getCurrencyCodeFromCookies = async () => {
	const pageCookies = cookies();
	const cookieCurrency = pageCookies.get(COOKIE.CURRENT_CURRENCY)?.value;
	const doesCookieExist = !!cookieCurrency && cookieCurrency !== 'null';

	if (!doesCookieExist) {
		const cfCountryCode = getCFCountryCode();
		const geolocationCurrency = await fetchUserLocationCurrency({
			countryCode: cfCountryCode,
		});
		const currentCurrency = geolocationCurrency?.code || 'USD';
		return currentCurrency;
	}

	return cookieCurrency;
};

export const getCityCodeFromCookies = () => {
	const pageCookies = cookies();
	const cityCode = pageCookies.get(COOKIE.CURRENT_CITY_CODE)?.value;
	return !!cityCode && cityCode !== 'null' ? cityCode : GLOBAL_CITY_CODE;
};

export const getPathFromHeaders = () => {
	const headersInstance = headers();
	const path = headersInstance.get('x-pathname') as string;
	return path || '';
};

export const getQueryFromHeaders = () => {
	const headersInstance = headers();
	const query = headersInstance.get('x-query') as string;
	return query ? JSON.parse(query) : {};
};

export const getCFCountryCode = () => {
	const headersInstance = headers();
	const cloudfrontCountryCode = headersInstance.get(
		HEADER.CLOUDFRONT_COUNTRY_CODE,
	) as string;
	return cloudfrontCountryCode || 'AE';
};

export const hasFallbackLangQuery = () => {
	const query = getQueryFromHeaders();
	const { isFallbackLang } = query;
	return isFallbackLang === 'true';
};
