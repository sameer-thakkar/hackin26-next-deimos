import LogUtils from 'Utils/logUtils';
import { notify } from 'Components/common/notify';
import { getPostRequest } from 'Utils/fetchUtils';
import { getApiBaseUrl } from 'Utils/urlUtils';

/**
 * Subscribes to the given email
 * @param email
 * @param tourId
 * @param cityName
 * @param alertType
 */

export const sendAlertData = ({ email, tourId, cityName, alertType }) => {
	const request = getPostRequest({ email, tourId, cityName, alertType });

	return fetch(`${getApiBaseUrl()}/api/v1/alert/log-alert-details`, request)
		.then(() => {
			LogUtils.log('Subscription successful');
		})
		.catch(err => {
			LogUtils.error(err);
			notify.showNetworkError(err);
		});
};
