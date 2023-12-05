import cookie from 'nookies';

import { getBaseUrl } from 'Utils/urlUtils';

import { ActionTypes } from 'Actions/actions';

import { ACTIVE_LANGUAGE_CODES, COOKIE } from 'Constants/constants';

export const requestLanguages = () => ({
	type: ActionTypes.REQUEST_LANGUAGES,
});
export const receiveLanguages = ({ list, url }: any) => ({
	list,
	url,
	type: ActionTypes.RECEIVE_LANGUAGES,
	receivedAt: Date.now(),
});

// @ts-expect-error TS(7031): Binding element 'code' implicitly has an 'any' typ... Remove this comment to see the full error message
export const changeLanguage = ({ code, context = {} }) => {
	let sanitizedCode = code;
	if (!ACTIVE_LANGUAGE_CODES.includes(code)) {
		sanitizedCode = 'en';
	}
	cookie.set(context, COOKIE.CONTENT_LANG, sanitizedCode, {
		httpOnly: false,
		path: '/',
	});
	cookie.destroy(context, COOKIE.GOOGLE_TRANSLATE, {
		httpOnly: false,
		path: '/',
		// @ts-expect-error TS(2532): Object is possibly 'undefined'.
		domain: getBaseUrl().replace('https://www', ''),
	});
	cookie.set(context, COOKIE.GOOGLE_TRANSLATE, `/en/${sanitizedCode}`, {
		httpOnly: false,
		path: '/',
	});
	cookie.set(context, COOKIE.GOOGLE_TRANSLATE, `/en/${sanitizedCode}`, {
		httpOnly: false,
		path: '/',
		// @ts-expect-error TS(2532): Object is possibly 'undefined'.
		domain: getBaseUrl().replace('https://www', ''),
	});

	return {
		code: sanitizedCode,
		type: ActionTypes.CHANGE_LANGUAGE,
	};
};

export const changeLocalizedContentLanguage = ({ lang } = { lang: 'en' }) => {
	return {
		lang,
		type: ActionTypes.CHANGE_LOCALIZED_CONTENT_LANGUAGE,
	};
};
