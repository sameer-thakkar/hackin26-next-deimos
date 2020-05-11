import { Map } from 'immutable';
import { decrementAPICount } from 'Actions/apiCount';
import {
	requestCreditsPurchaseRedirection,
	receivedCreditsPurchaseRedirection,
} from 'Actions/creditsPurchaseRedirection';
import fetch from 'Utils/fetchWrapper';
import LogUtils from 'Utils/logUtils';
import { getApiBaseUrl, getSanitizedPaxQuery } from 'Utils/urlUtils';
import { notify } from 'Components/core/common/notify';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';
import { getBookingFlowUrl } from 'Utils/bookingFlowUtils';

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
			console.log(`${protocol}//${hostname}${getBookingFlowUrl({
				productId: tourGroupId,
				lang,
				date,
				time,
				pax: getSanitizedPaxQuery({ selectionMap }),
				variantId: tourId,
			})}`);
			window.location = `${protocol}//${hostname}${getBookingFlowUrl({
				productId: tourGroupId,
				lang,
				date,
				time,
				pax: getSanitizedPaxQuery({ selectionMap }),
				variantId: tourId,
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
