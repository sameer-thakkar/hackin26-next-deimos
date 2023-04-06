import { notify } from 'Components/common/notify';

import { getApiCurrencyParameter } from 'Utils/fetchUtils';
import fetch from 'Utils/fetchWrapper';
import { error } from 'Utils/logUtils';
import { getCurrentCurrency } from 'Utils/stateUtils';
import { getApiCDNBaseUrl } from 'Utils/urlUtils';

import {
	receiveCalendarInventories,
	requestCalendarInventories,
} from 'Actions/calendar';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';

export const fetchCalendarInventories =
	({ id, fromDate = '', toDate = '', currency, req, tourId }: any) =>
	(dispatch: any, getState: any) => {
		const currentCurrency = getCurrentCurrency(getState()) || currency;
		const currentCurrencyParam = getApiCurrencyParameter(currentCurrency);
		const fromDateParam = fromDate ? `&from-date=${fromDate}` : '';
		const toDateParam = toDate ? `&to-date=${toDate}` : '';
		const tourIdParam = tourId ? `&tourId=${tourId}` : '';
		const url = `${getApiCDNBaseUrl({
			state: getState(),
		})}/api/v7/tour-groups/${id}/calendar?${fromDateParam}${toDateParam}${currentCurrencyParam}${tourIdParam}`;

		dispatch(requestCalendarInventories({ id, tourId }));

		const options = req ? { headers: { cookie: req.headers.cookie } } : {};

		return fetch(url, options)
			.then(response => response.json())
			.then(inventoryJson =>
				dispatch(
					receiveCalendarInventories({
						id,
						tourId,
						payload: {
							...inventoryJson,
						},
					}),
				),
			)
			.catch(err => {
				dispatch(setAPIServerAPIStatus(url, err.status));
				error(err);
				notify.showNetworkError(err);
			});
	};
