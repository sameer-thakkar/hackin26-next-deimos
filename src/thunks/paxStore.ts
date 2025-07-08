import { getApiCDNBaseUrlV2 } from 'Utils/urlUtils';

import {
	fetchPaxTypesFailure,
	fetchPaxTypesRequest,
	fetchPaxTypesSuccess,
} from 'Actions/paxStore';

// Thunk
export const fetchPaxTypes =
	(languageCode: string = 'en') =>
	async (dispatch: any, getState: any) => {
		dispatch(fetchPaxTypesRequest());
		try {
			const response = await fetch(
				`${getApiCDNBaseUrlV2({
					state: getState(),
				})}/api/v2/pax-types?language=${languageCode}`,
			);
			if (!response.ok) {
				throw new Error('Failed to fetch pax types');
			}
			const data = await response.json();
			dispatch(fetchPaxTypesSuccess(data));
		} catch (error) {
			dispatch(fetchPaxTypesFailure());
		}
	};
