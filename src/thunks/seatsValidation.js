import { decrementAPICount, incrementAPICount } from 'Actions/apiCount';
import fetch from 'Utils/fetchWrapper';
import LogUtils from 'Utils/logUtils';
import UrlUtils from 'Utils/urlUtils';
import { notify } from 'Utils/notify';
import {
	requestSeatSelectionValidation,
	receiveSeatSelectionValidation,
} from 'Actions/seatSelectionValidation';
import { getPostRequest } from 'Utils/fetchUtils';

export const fetchSelectedSeatsValidationDetails = seatsData => dispatch => {
	const request = getPostRequest(seatsData);
	dispatch(incrementAPICount());
	dispatch(requestSeatSelectionValidation());

	return fetch(
		`${UrlUtils.getApiBaseUrl()}/api/v1/seatmap/validate-seats`,
		request,
	)
		.then(response => response.json())
		.then(json => {
			dispatch(decrementAPICount());
			dispatch(receiveSeatSelectionValidation(json));
		})
		.catch(err => {
			LogUtils.error(err);
			dispatch(
				receiveSeatSelectionValidation({
					invalidBookableList: [
						{
							bookableInvalidityReason: 'UNAVAILABLE',
							priority: 2,
							invalidBookableIds: ['SE-STALLS-C-11'],
						},
						{
							bookableInvalidityReason: 'SIDE_SEAT_NOT_SELECTED',
							priority: 1,
							invalidBookableIds: ['SE-STALLS-C-11'],
						},
					],
				}),
			);
			notify.showNetworkError(err);
			dispatch(decrementAPICount());
		});
};
