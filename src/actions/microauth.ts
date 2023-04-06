import { ActionTypes } from 'Actions/actions';

export const setMicroauthDetails = ({ id, microauthDetails }: any) => ({
	type: ActionTypes.SET_MICROAUTH_DETAILS,
	payload: {
		id: String(id),
		microauthDetails,
	},
});

// @ts-expect-error TS(7006): Parameter 'id' implicitly has an 'any' type.
export const setMicroauthResponseData = (id, { success, msg }) => ({
	id: String(id),
	success,
	msg,
	type: ActionTypes.SET_MICROAUTH_RESPONSE_DATA,
});

export const changeMicroauthStatus = ({ id, status }: any) => ({
	id: String(id),
	status,
	type: ActionTypes.CHANGE_MICROAUTH_STATUS,
});

export const handleMicroauthAttemptFailure = ({ id, status }: any) => ({
	type: ActionTypes.HANDLE_MICROAUTH_ATTEMPT_FAILURE,
	payload: {
		id: String(id),
		status,
	},
});
