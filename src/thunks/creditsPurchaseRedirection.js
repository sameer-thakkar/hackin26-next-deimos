import { Map } from 'immutable';
import { decrementAPICount } from 'Actions/apiCount';
import {
	requestCreditsPurchaseRedirection,
	receivedCreditsPurchaseRedirection,
} from 'Actions/creditsPurchaseRedirection';
import fetch from 'Utils/fetchWrapper';
import LogUtils from 'Utils/logUtils';
import {
	getApiBaseUrl,
	getQueryObject,
	getSanitizedPaxQuery,
} from 'Utils/urlUtils';
import { notify } from 'Components/core/common/notify';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';
import { getBookingFlowUrl } from 'Utils/bookingFlowUtils';
import { QUERY_PARAM } from 'Constants/constants';

export const fetchCreditsPurchaseRedirection = ({
	requestParams,
}) => dispatch => {
	const { amount, currencyCode, bookingType, lang } = requestParams;
	const url = `${getApiBaseUrl()}/api/v1/credits/calculate-pax-tour?amount=${amount}&currency=${currencyCode}&bookingType=${bookingType}`;
	dispatch(requestCreditsPurchaseRedirection());

	return fetch(url)
		.then(response => response.json())
		.then(json => {
			const { tourGroupId, pax, tourId, date, time } = json;
			dispatch(receivedCreditsPurchaseRedirection());
			const selectionMap = new Map({
				ADULT: pax,
			});
			const { protocol, hostname } = window.location;
			const source =
				getQueryObject(window.location) &&
				getQueryObject(window.location)[QUERY_PARAM.SOURCE]
					? getQueryObject(window.location)[QUERY_PARAM.SOURCE]
					: null;
			window.location = `${protocol}//${hostname}${getBookingFlowUrl({
				productId: tourGroupId,
				lang,
				date,
				time,
				pax: getSanitizedPaxQuery({ selectionMap }),
				variantId: tourId,
				...(source && { source }),
			})}`;
		})
		.catch(err => {
			dispatch(receivedCreditsPurchaseRedirection());
			dispatch(setAPIServerAPIStatus(url, err.status));
			LogUtils.error(err);
			dispatch(decrementAPICount());
			notify.showNetworkError(err);
		});
};
