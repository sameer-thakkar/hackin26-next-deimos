import EnvUtils from './envUtils';
import { COOKIE } from 'Constants/constants';

export const checkIfIE = cookies => {
	if (EnvUtils.isServer()) {
		const ua = cookies.get(COOKIE.USER_AGENT);
		if (ua) {
			const is_ie =
				ua.indexOf('MSIE ') > -1 || ua.indexOf('Trident/') > -1;
			return is_ie;
		}
		return null;
	}

	if (window && window.navigator) {
		const ua = window.navigator.userAgent;
		/* MSIE used to detect old browsers and Trident used to newer ones*/
		const is_ie = ua.indexOf('MSIE ') > -1 || ua.indexOf('Trident/') > -1;
		return is_ie;
	}
	return false;
};

export default { checkIfIE };
