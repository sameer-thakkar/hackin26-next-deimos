import CookieUtils from 'Utils/cookieUtils';
import { COOKIE } from 'Constants/constants';
import { isValidJP } from 'Utils/validationUtils';
import fetch from 'Utils/fetchWrapper';
import UrlUtils from 'Utils/urlUtils';
import LogUtils from 'Utils/logUtils';
import { notify } from 'Utils/notify';

const submitJpmId = (bookingId, emailId) => {
	const jpn = CookieUtils.getCookie(COOKIE.JPN_SESSION_ID);
	if (jpn && isValidJP(jpn)) {
		fetch(`${UrlUtils.getApiBaseUrl()}/api/v2/order/${bookingId}/verify?
		email=${emailId}&
		jpmilesId=${jpn}`)
			.then(LogUtils.log('jpmilesId submitted'))
			.catch(error => {
				LogUtils.error(`Error in submitting jpmilesId ${error}`);
				notify.showNetworkError(error);
			});
	}
};

export const submitJpn = submitJpmId;
