import { notify } from 'Components/common/notify';

import { getApiCurrencyParameter } from 'Utils/fetchUtils';
import fetch from 'Utils/fetchWrapper';
import { error } from 'Utils/logUtils';
import { getCurrentCurrency } from 'Utils/stateUtils';
import { getApiCDNBaseUrl } from 'Utils/urlUtils';

import { setAPIServerAPIStatus } from 'Actions/serverStatus';
import { receiveSlots, requestSlots } from 'Actions/slots';

export const fetchSlots = ({ id: productId, forDays = 10 }) => (
	dispatch,
	getState,
) => {
	dispatch(requestSlots(productId));
	const currencyCode = getCurrentCurrency(getState());
	const currencyParam = getApiCurrencyParameter(currencyCode);
	const url = `${getApiCDNBaseUrl({
		state: getState(),
	})}/api/v6/tour-groups/slots/get/${productId}?for-days=${forDays}${currencyParam}`;

	return fetch(url)
		.then(response => response.json())
		.then(slotsJson => {
			dispatch(receiveSlots(productId, slotsJson));
		})
		.catch(err => {
			dispatch(setAPIServerAPIStatus(url, err.status));
			notify.showNetworkError(err);
			error(err);
		});
};
