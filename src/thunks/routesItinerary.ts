import { notify } from 'Components/common/notify';

import fetch from 'Utils/fetchWrapper';
import { error } from 'Utils/logUtils';
import { getCurrentLanguageCode, shouldFetch } from 'Utils/stateUtils';
import { getApiCDNBaseUrl } from 'Utils/urlUtils';

import { decrementAPICount } from 'Actions/apiCount';
import { receiveItineraryData, requestItinerary } from 'Actions/itinerary';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';

export const fetchItineraryData =
	({ id, sections = true }: { id: number; sections?: boolean }) =>
	(dispatch: (arg0: any) => void, getState: any) => {
		const state = getState();
		const lang = getCurrentLanguageCode(state);
		// const url = `${getApiCDNBaseUrl({
		// 	state,
		// })}/api/v6/tour-groups/${id}/experience-itineraries/?&sections=${sections}&language=${lang.toUpperCase()}`;
		const url = `https://api.headout.com/api/v6/tour-groups/${id}/experience-itineraries/?&sections=${sections}&language=${lang.toUpperCase()}`;
		if (!shouldFetch(state, url, 10)) return Promise.resolve();

		dispatch(requestItinerary({ id }));

		return fetch(url)
			.then(response => response.json())
			.then(json =>
				dispatch(
					receiveItineraryData({
						id,
						response: json,
					}),
				),
			)
			.catch(err => {
				dispatch(setAPIServerAPIStatus(url, err.status));
				error(err);
				notify.showNetworkError(err);
				dispatch(decrementAPICount());
			});
	};

// /api/v6/tour-groups/3436/experience-itineraries/
