import { ActionTypes } from './actions';
import { ACTIVE_LANGUAGE_CODES, COOKIE } from '../constants/constants';
import UrlUtils from '../utils/urlUtils';

export const requestLanguages = () => ({
	type: ActionTypes.REQUEST_LANGUAGES,
});
export const receiveLanguages = ({ list, url }) => ({
	list,
	url,
	type: ActionTypes.RECEIVE_LANGUAGES,
	receivedAt: Date.now(),
});

export const changeLanguage = ({ code, cookies }) => {
	let sanitizedCode = code;
	if (!ACTIVE_LANGUAGE_CODES.includes(code)) {
		sanitizedCode = 'en';
	}
	// if (cookies) {
	// 	cookies.set(COOKIE.CONTENT_LANG, sanitizedCode, {
	// 		httpOnly: false,
	// 		path: '/',
	// 	});
	// 	cookies.remove(COOKIE.GOOGLE_TRANSLATE, {
	// 		httpOnly: false,
	// 		path: '/',
	// 		domain: UrlUtils.getBaseUrl().replace('https://www', ''),
	// 	});
	// 	cookies.set(COOKIE.GOOGLE_TRANSLATE, `/en/${sanitizedCode}`, {
	// 		httpOnly: false,
	// 		path: '/',
	// 	});
	// 	cookies.set(COOKIE.GOOGLE_TRANSLATE, `/en/${sanitizedCode}`, {
	// 		httpOnly: false,
	// 		path: '/',
	// 		domain: UrlUtils.getBaseUrl().replace('https://www', ''),
	// 	});
	// }
	return {
		code: sanitizedCode,
		type: ActionTypes.CHANGE_LANGUAGE,
	};
};
