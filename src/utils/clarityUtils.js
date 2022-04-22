import { isServer } from './envUtils';
import { getCookie } from './cookieUtils';
import {
	CLARITY_PLAYER_URL,
	CLARITY_PROJECT_ID_SESSION_STORAGE_KEY,
} from 'Constants/constants';

export const getClarityUrl = () => {
	if (isServer()) {
		return null;
	}
	const userIdCookie = getCookie('_clck');
	const userId = userIdCookie?.split('|')[0];
	const sessionIdCookie = getCookie('_clsk');
	const sessionId = sessionIdCookie?.split('|')[0];
	const clarityProjectId = window.sessionStorage.getItem(
		CLARITY_PROJECT_ID_SESSION_STORAGE_KEY,
	);

	return userIdCookie === null ||
		sessionIdCookie === null ||
		clarityProjectId === null
		? null
		: `${CLARITY_PLAYER_URL}${clarityProjectId}/${userId}/${sessionId}`;
};
