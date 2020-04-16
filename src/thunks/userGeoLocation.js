import LogUtils from 'Utils/logUtils';
import { notify } from 'Components/core/common/notify';
import { IP_INFO_TOKEN } from 'Constants/constants';
import {
	receivedUserCountry,
	requestUserCountry,
} from 'Actions/userGeoLocation';
import StateUtils from 'Utils/stateUtils';

export const fetchUserGeoLocation = () => (dispatch, getState) => {
	const url = `https://ipinfo.io/json?token=${IP_INFO_TOKEN}`;
	dispatch(requestUserCountry());
	const currentCountryCode = StateUtils.getCurrentCountryCode(getState());
	return fetch(url)
		.then(response => response.json())
		.then(json => {
			const country = json.country || currentCountryCode;
			dispatch(receivedUserCountry(country));
		})
		.catch(err => {
			LogUtils.error(err);
			notify.showNetworkError(err);
			dispatch(receivedUserCountry(currentCountryCode));
		});
};
