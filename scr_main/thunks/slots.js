import StateUtils from 'Utils/stateUtils';
import { receiveSlots, requestSlots } from 'Actions/slots';
import LogUtils from 'Utils/logUtils';
import UrlUtils from 'Utils/urlUtils';
import fetch from 'Utils/fetchWrapper';
import { notify } from 'Utils/notify';

export const fetchSlots = ({ id: productId, forDays = 10 }) => (
	dispatch,
	getState,
) => {
	dispatch(requestSlots(productId));
	const currencyCode = StateUtils.getCurrentCurrency(getState());
	const currencyParam = currencyCode ? `&currency=${currencyCode}` : '';

	return fetch(
		`${UrlUtils.getApiCDNBaseUrl({
			state: getState(),
		})}/api/v5/tour-group/slots/get/${productId}?for-days=${forDays}${currencyParam}`,
	)
		.then(response => response.json())
		.then(slotsJson => {
			dispatch(receiveSlots(productId, slotsJson));
		})
		.catch(err => {
			notify.showNetworkError(err);
			LogUtils.error(err);
		});
};
