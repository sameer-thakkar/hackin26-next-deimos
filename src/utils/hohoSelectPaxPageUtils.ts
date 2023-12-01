import { QUERY_PARAM } from 'Constants/constants';

export const isHOHOFullScreenPAXEnabled = (location: Record<string, any>) => {
	const queryParam =
		location.query[QUERY_PARAM.HOHO_MWEB_FULL_SCREEN_PAX] === 'true';

	if (queryParam) {
		return queryParam;
	}

	let sessionParam = false;
	if (typeof window !== 'undefined') {
		sessionParam =
			sessionStorage.getItem(QUERY_PARAM.HOHO_MWEB_FULL_SCREEN_PAX) ===
			'true';
	}

	return queryParam || sessionParam;
};
