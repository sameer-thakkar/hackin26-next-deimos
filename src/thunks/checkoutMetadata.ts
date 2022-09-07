import fetch from 'Utils/fetchWrapper';
import { getApiCDNBaseUrl } from 'Utils/urlUtils';
import { error } from 'Utils/logUtils';
import { getPostRequest } from 'Utils/fetchUtils';
import { getCurrentLanguageCode } from 'Utils/stateUtils';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';
import {
	receiveCheckoutMetadata,
	requestCheckoutMetadata,
} from 'Actions/checkoutMetadata';
import { notify } from 'Components/common/notify';

interface TTourIdRequestTypes {
	tourId: number;
	date: string;
	time: string;
}

interface TfetchCheckoutMetadataParams {
	id: string;
	requestArray: Array<TTourIdRequestTypes>;
}

export const fetchCheckoutMetadata =
	({ id, requestArray }: TfetchCheckoutMetadataParams) =>
	(dispatch, getState) => {
		const lang: string = getCurrentLanguageCode(getState());
		const url = `${getApiCDNBaseUrl({
			state: getState(),
		})}/api/v1/checkout-page-info`;

		// Prevent any "Malformed request" i.e. request without any of - tourId, date or time.
		if (
			!requestArray.length ||
			requestArray.some(
				({ tourId, date, time }) => !tourId || !date || !time,
			)
		)
			return Promise.resolve();
		dispatch(requestCheckoutMetadata({ id }));
		const options = getPostRequest({
			language: lang.toUpperCase(),
			checkoutBookingComponents: requestArray,
		});
		return fetch(url, options)
			.then(response => response.json())
			.then(json => {
				const { checkoutPageInfoItems } = json;
				dispatch(
					receiveCheckoutMetadata({
						id,
						payload: checkoutPageInfoItems,
					}),
				);
			})
			.catch(err => {
				dispatch(setAPIServerAPIStatus(url, err.status));
				error(err);
				notify.showNetworkError(err);
			});
	};
