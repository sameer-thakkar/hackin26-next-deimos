import { setPaymentGatewayDetails } from 'Actions/paymentGateway';
import fetch from 'Utils/fetchWrapper';
import UrlUtils from 'Utils/urlUtils';
import LogUtils from 'Utils/logUtils';
import { notify } from 'Utils/notify';

export const fetchPaymentGateway = (tourCountry, cardBin) => (
	dispatch,
	getState,
) => {
	const baseUrl = `${UrlUtils.getApiCDNBaseUrl({
		state: getState(),
	})}/api/v1/payment-gateway/`;
	const query = { tourCountry, ...(cardBin && { cardBin }) };
	const url = `${baseUrl}?${UrlUtils.getStringifiedQueryFromObject(query, {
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
			LogUtils.error(
				'An error occured while fetching payment gateway details',
				err,
			);
			notify.showNetworkError(err);
		});
};
