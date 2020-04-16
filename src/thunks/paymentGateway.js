import { setPaymentGatewayDetails } from 'Actions/paymentGateway';
import fetch from 'Utils/fetchWrapper';
import {
	getApiCDNBaseUrl,
	getStringifiedQueryFromObject,
} from 'Utils/urlUtils';
import LogUtils from 'Utils/logUtils';
import { notify } from 'Components/core/common/notify';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';

export const fetchPaymentGateway = (tourCountry, cardBin) => (
	dispatch,
	getState,
) => {
	const baseUrl = `${getApiCDNBaseUrl({
		state: getState(),
	})}/api/v1/payment-gateway/`;
	const query = { tourCountry, ...(cardBin && { cardBin }) };
	const url = `${baseUrl}?${getStringifiedQueryFromObject(query, {
		sort: false,
	})}`;
	return fetch(url)
		.then(response => response.json())
		.then(({ cardCheckRequired, paymentGateway }) => {
			dispatch(
				setPaymentGatewayDetails(
					cardCheckRequired,
					paymentGateway,
					cardBin,
				),
			);
		})
		.catch(err => {
			dispatch(setAPIServerAPIStatus(url, err.status));
			LogUtils.error(
				'An error occured while fetching payment gateway details',
				err,
			);
			notify.showNetworkError(err);
		});
};
