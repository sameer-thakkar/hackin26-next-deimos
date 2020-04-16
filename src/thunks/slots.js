import StateUtils from 'Utils/stateUtils';
import { receiveSlots, requestSlots } from 'Actions/slots';
import LogUtils from 'Utils/logUtils';
import { getApiCDNBaseUrl } from 'Utils/urlUtils';
import fetch from 'Utils/fetchWrapper';
import { notify } from 'Components/core/common/notify';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';
import { getApiCurrencyParameter } from 'Utils/fetchUtils';

export const fetchSlots = ({ id: productId, forDays = 10 }) => (
	dispatch,
	getState,
) => {
	dispatch(requestSlots(productId));
	const currencyCode = StateUtils.getCurrentCurrency(getState());
	const currencyParam = getApiCurrencyParameter(currencyCode);
	const url = `${getApiCDNBaseUrl({
		state: getState(),
	})}/api/v5/tour-group/slots/get/${productId}?for-days=${forDays}${currencyParam}`;

	return fetch(url)
		.then(response => response.json())
		.then(slotsJson => {
			dispatch(receiveSlots(productId, slotsJson));
		})
		.catch(err => {
			dispatch(setAPIServerAPIStatus(url, err.status));
			notify.showNetworkError(err);
			LogUtils.error(err);
		});
};
