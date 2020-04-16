import { decrementAPICount, incrementAPICount } from 'Actions/apiCount';
import fetch from 'Utils/fetchWrapper';
import LogUtils from 'Utils/logUtils';
import { getApiBaseUrl } from 'Utils/urlUtils';
import { notify } from 'Components/core/common/notify';
import {
	receiveSeatSelectionValidation,
	requestSeatSelectionValidation,
} from 'Actions/seatSelectionValidation';
import { getPostRequest } from 'Utils/fetchUtils';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';

export const fetchSelectedSeatsValidationDetails = seatsData => dispatch => {
	const request = getPostRequest(seatsData);
	dispatch(incrementAPICount());
	dispatch(requestSeatSelectionValidation());
	const url = `${getApiBaseUrl()}/api/v1/seatmap/validate-seats`;
	return fetch(url, request)
		.then(response => response.json())
		.then(json => {
			dispatch(decrementAPICount());
			dispatch(receiveSeatSelectionValidation(json));
		})
		.catch(err => {
			LogUtils.error(err);
			dispatch(setAPIServerAPIStatus(url, err.status));
			notify.showNetworkError(err);
			dispatch(decrementAPICount());
		});
};
