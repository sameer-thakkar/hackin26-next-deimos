import { getCookie } from 'Utils/cookieUtils';
import { COOKIE } from 'Constants/constants';
import { isValidJP } from 'Utils/validationUtils';
import fetch from 'Utils/fetchWrapper';
import { getApiBaseUrl } from 'Utils/urlUtils';
import { log, error } from 'Utils/logUtils';
import { notify } from 'Components/common/notify';

const submitJpmId = (bookingId, emailId) => {
	const jpn = getCookie(COOKIE.JPN_SESSION_ID);
	if (jpn && isValidJP(jpn)) {
		fetch(`${getApiBaseUrl()}/api/v2/order/${bookingId}/verify?
		email=${emailId}&
		jpmilesId=${jpn}`)
			.then(log('jpmilesId submitted'))
			.catch(error => {
				error(`Error in submitting jpmilesId ${error}`);
				notify.showNetworkError(error);
			});
	}
};

export const submitJpn = submitJpmId;
