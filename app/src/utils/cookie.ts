import { getNakedDomain } from 'app/src/utils/host';
import cookie from 'nookies';

import { ACTIVE_LANGUAGE_CODES, COOKIE } from 'Constants/constants';

export const setLanguageCookie = ({
	value,
	host,
	context,
}: {
	value: string;
	host: string;
	context?: {};
}) => {
	let sanitizedCode = value;
	if (!ACTIVE_LANGUAGE_CODES.includes(value)) {
		sanitizedCode = 'en';
	}

	const nakedDomain = getNakedDomain(host);
	const cookies = cookie.get(context);
	const cookieLang = cookies[COOKIE.CONTENT_LANG];

	if (cookieLang !== sanitizedCode) {
		cookie.set(context, COOKIE.CONTENT_LANG, sanitizedCode, {
			httpOnly: false,
			path: '/',
			domain: nakedDomain,
		});
		cookie.set(context, COOKIE.GOOGLE_TRANSLATE, `/en/${sanitizedCode}`, {
			httpOnly: false,
			path: '/',
			domain: nakedDomain,
		});
	}
};

export const setCityCookie = ({
	value,
	context,
}: {
	value: string | null;
	context?: {};
}) => {
	cookie.set(context, COOKIE.CURRENT_CITY_CODE, String(value), {
		httpOnly: false,
		path: '/',
	});
};
