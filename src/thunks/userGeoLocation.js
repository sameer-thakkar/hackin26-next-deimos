import fetch from 'Utils/fetchWrapper';
import { error } from 'Utils/logUtils';
import { notify } from 'Components/common/notify';
import {
	receivedUserCountry,
	requestUserCountry,
} from 'Actions/userGeoLocation';
import { getCurrentCountryCode } from 'Utils/stateUtils';
import { getApiBaseUrl } from 'Utils/urlUtils';

export const fetchUserGeoLocation = () => (dispatch, getState) => {
	const url = `${getApiBaseUrl()}/api/v2/geolocate/city`;
	dispatch(requestUserCountry());
	const currentCountryCode = getCurrentCountryCode(getState());
	return fetch(url)
		.then(response => response.json())
		.then(json => {
			const country = json.currentCountry.code || currentCountryCode;
			dispatch(receivedUserCountry(country));
		})
		.catch(err => {
			error(err);
			notify.showNetworkError(err);
			dispatch(receivedUserCountry(currentCountryCode));
		});
};
