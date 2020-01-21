import { decrementAPICount, incrementAPICount } from 'Actions/apiCount';
import {
	receiveReferralInformation,
	receiveReferralUsageInformation,
	removeReferralUsageInformation,
	requestReferralInformation,
	requestReferralUsageInformation,
} from 'Actions/referral';
import fetch from 'Utils/fetchWrapper';
import LogUtils from 'Utils/logUtils';
import UrlUtils from 'Utils/urlUtils';
import { notify } from 'Utils/notify';
import { getPostRequest } from 'Utils/fetchUtils';

export const fetchReferralInformation = ({ token, req }) => dispatch => {
	dispatch(requestReferralInformation());

	dispatch(incrementAPICount());
	const url = `${UrlUtils.getApiBaseUrl()}/api/v1/referral-info/get/${token}`;
	const options = req ? { headers: { cookie: req.headers.cookie } } : {};

	return fetch(url, options)
		.then(response => response.json())
		.then(json => {
			dispatch(decrementAPICount());
			dispatch(receiveReferralInformation({ ...json, token }));
		})
		.catch(err => {
			LogUtils.error(err);
			dispatch(decrementAPICount());
			notify.showNetworkError(err);
		});
};

export const getReferralUsageInformation = token => dispatch => {
	dispatch(incrementAPICount());

	dispatch(requestReferralUsageInformation());

	const request = getPostRequest({ token });

	return fetch(
		`${UrlUtils.getApiBaseUrl()}/api/v1/referral-info/attribute/token`,
		request,
	)
		.then(response => response.json())
		.then(json => {
			dispatch(receiveReferralUsageInformation());
			dispatch(decrementAPICount());
			return json;
		})
		.catch(err => {
			LogUtils.error(err);
			notify.showNetworkError(err);
		});
};

export const resetReferralUsageInformation = () => dispatch => {
	dispatch(removeReferralUsageInformation());
};
