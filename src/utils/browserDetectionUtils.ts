import { COOKIE } from 'Constants/constants';

import { isServer } from './envUtils';

export const checkIfIE = (cookies: any) => {
	if (isServer()) {
		const ua = cookies?.[COOKIE.USER_AGENT];
		if (ua) {
			const is_ie =
				ua.indexOf('MSIE ') > -1 || ua.indexOf('Trident/') > -1;
			return is_ie;
		}
		return null;
	}

	if (typeof window !== 'undefined' && window.navigator) {
		const ua = window.navigator.userAgent;
		/* MSIE used to detect old browsers and Trident used to newer ones*/
		const is_ie = ua.indexOf('MSIE ') > -1 || ua.indexOf('Trident/') > -1;
		return is_ie;
	}
	return false;
};
