import { ActionTypes } from 'Actions/actions';

export const setMicroauthDetails = ({ id, microauthDetails }) => ({
	type: ActionTypes.SET_MICROAUTH_DETAILS,
	payload: {
		id: String(id),
		microauthDetails,
	},
});

export const setMicroauthResponseData = (id, { success, msg }) => ({
	id: String(id),
	success,
	msg,
	type: ActionTypes.SET_MICROAUTH_RESPONSE_DATA,
});

export const changeMicroauthStatus = ({ id, status }) => ({
	id: String(id),
	status,
	type: ActionTypes.CHANGE_MICROAUTH_STATUS,
});

export const handleMicroauthAttemptFailure = ({ id, status }) => ({
	type: ActionTypes.HANDLE_MICROAUTH_ATTEMPT_FAILURE,
	payload: {
		id: String(id),
		status,
	},
});
