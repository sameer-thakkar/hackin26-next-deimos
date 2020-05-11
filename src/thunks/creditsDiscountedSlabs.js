import { decrementAPICount } from 'Actions/apiCount';
import {
	requestCreditsDiscountedSlabs,
	receiveCreditsDiscountedSlabs,
} from 'Actions/creditsDiscountedSlabs';
import fetch from 'Utils/fetchWrapper';
import LogUtils from 'Utils/logUtils';
import { getApiBaseUrl, getSanitizedPaxQuery } from 'Utils/urlUtils';
import { notify } from 'Components/core/common/notify';
import StateUtils from 'Utils/stateUtils';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';
import { Map } from 'immutable';
import { getBookingFlowUrl } from 'Utils/bookingFlowUtils';

export const fetchCreditsDiscountedSlabs = () => (dispatch, getState) => {
	const url = `${getApiBaseUrl()}/api/v1/credits/meta`;
	if (!StateUtils.shouldFetch(getState(), url, 120)) return Promise.resolve();
	dispatch(requestCreditsDiscountedSlabs());

	return fetch(url)
		.then(response => response.json())
		.then(json => {
			const dummy = {
				"tourId": 23912,
				"tourGroupId": 12454,
				"pax": 1300,
				"date": "2020-05-11",
				"time": "00:00:00"
			};
			const { tourGroupId, pax, tourId, date, time } = dummy;
			const selectionMap = new Map({
				ADULT: pax,
			});
			const { protocol, hostname } = window.location;
			console.log(`${protocol}//${hostname}${getBookingFlowUrl({
				productId: tourGroupId,
				lang: '',
				date,
				time,
				pax: getSanitizedPaxQuery({ selectionMap }),
				variantId: tourId,
			})}`, getSanitizedPaxQuery({ selectionMap }));
			dispatch(receiveCreditsDiscountedSlabs(json));
		})
		.catch(err => {
			dispatch(setAPIServerAPIStatus(url, err.status));
			LogUtils.error(err);
			dispatch(decrementAPICount());
			notify.showNetworkError(err);
		});
};
