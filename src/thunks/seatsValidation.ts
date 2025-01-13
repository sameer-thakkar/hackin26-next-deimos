import { notify } from 'Components/common/notify';

import { sendCoralogixLog } from 'Utils/coralogix/log';
import { getPostRequest } from 'Utils/fetchUtils';
import fetch from 'Utils/fetchWrapper';
import { error } from 'Utils/logUtils';
import { getApiBaseUrl } from 'Utils/urlUtils';

import { decrementAPICount, incrementAPICount } from 'Actions/apiCount';
import {
	receiveSeatSelectionValidation,
	requestSeatSelectionValidation,
} from 'Actions/seatSelectionValidation';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';

export const fetchSelectedSeatsValidationDetails =
	(seatsData: string) => (dispatch: any) => {
		const request = getPostRequest(seatsData);
		dispatch(incrementAPICount());
		// @ts-expect-error TS(2554): Expected 1 arguments, but got 0.
		dispatch(requestSeatSelectionValidation());
		const url = `${getApiBaseUrl()}/api/v1/seatmap/validate-seats`;
		return fetch(url, request)
			.then(response => response.json())
			.then(json => {
				dispatch(decrementAPICount());
				dispatch(receiveSeatSelectionValidation(json));
			})
			.catch(err => {
				error(err);
				dispatch(setAPIServerAPIStatus(url, err.status));
				notify.showNetworkError(err);
				dispatch(decrementAPICount());

				sendCoralogixLog({
					title: 'Seatmap validate API failure',
					severity: 'WARNING',
					metaData: {
						error: err,
						request,
					},
				});
			});
	};
