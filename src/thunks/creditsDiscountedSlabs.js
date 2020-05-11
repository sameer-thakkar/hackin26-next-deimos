// import { decrementAPICount } from 'Actions/apiCount';
import {
	requestCreditsDiscountedSlabs,
	receiveCreditsDiscountedSlabs,
} from 'Actions/creditsDiscountedSlabs';
// import fetch from 'Utils/fetchWrapper';
// import LogUtils from 'Utils/logUtils';
// import { getApiBaseUrl } from 'Utils/urlUtils';
// import { notify } from 'Components/core/common/notify';
// import { setAPIServerAPIStatus } from 'Actions/serverStatus';

export const fetchCreditsDiscountedSlabs = () => (dispatch, getState) => {
	//const url = `${getApiBaseUrl()}/api/v1/credits/meta`;
	dispatch(requestCreditsDiscountedSlabs());
	const dummy = {
		slabs: [
			{
				currencyCode: 'USD',
				discountPercent: 10,
				start: 0,
				end: 100,
			},
			{
				currencyCode: 'USD',
				discountPercent: 15,
				start: 100,
				end: 250,
			},
			{
				currencyCode: 'USD',
				discountPercent: 20,
				start: 250,
				end: null,
			},
			{
				currencyCode: 'EUR',
				discountPercent: 10,
				start: 0,
				end: 91.15,
			},
			{
				currencyCode: 'EUR',
				discountPercent: 15,
				start: 91.15,
				end: 227.88,
			},
			{
				currencyCode: 'EUR',
				discountPercent: 20,
				start: 227.88,
				end: null,
			},
			{
				currencyCode: 'GBP',
				discountPercent: 10,
				start: 0,
				end: 80.61,
			},
			{
				currencyCode: 'GBP',
				discountPercent: 15,
				start: 80.61,
				end: 201.52,
			},
			{
				currencyCode: 'GBP',
				discountPercent: 20,
				start: 201.52,
				end: null,
			},
			{
				currencyCode: 'AUD',
				discountPercent: 10,
				start: 0,
				end: 153,
			},
			{
				currencyCode: 'AUD',
				discountPercent: 15,
				start: 153,
				end: 382.5,
			},
			{
				currencyCode: 'AUD',
				discountPercent: 20,
				start: 382.5,
				end: null,
			},
			{
				currencyCode: 'SGD',
				discountPercent: 10,
				start: 0,
				end: 141.27,
			},
			{
				currencyCode: 'SGD',
				discountPercent: 15,
				start: 141.27,
				end: 353.17,
			},
			{
				currencyCode: 'SGD',
				discountPercent: 20,
				start: 353.17,
				end: null,
			},
			{
				currencyCode: 'INR',
				discountPercent: 10,
				start: 0,
				end: 7554,
			},
			{
				currencyCode: 'INR',
				discountPercent: 15,
				start: 7554,
				end: 18884,
			},
			{
				currencyCode: 'INR',
				discountPercent: 20,
				start: 18884,
				end: null,
			},
			{
				currencyCode: 'AED',
				discountPercent: 10,
				start: 0,
				end: 367.32,
			},
			{
				currencyCode: 'AED',
				discountPercent: 15,
				start: 367.32,
				end: 918.29,
			},
			{
				currencyCode: 'AED',
				discountPercent: 20,
				start: 918.29,
				end: null,
			},
		],
		denominations: [
			{
				currencyCode: 'USD',
				amount: 50,
			},
			{
				currencyCode: 'USD',
				amount: 100,
			},
			{
				currencyCode: 'USD',
				amount: 250,
			},
			{
				currencyCode: 'EUR',
				amount: 50,
			},
			{
				currencyCode: 'EUR',
				amount: 100,
			},
			{
				currencyCode: 'EUR',
				amount: 200,
			},
			{
				currencyCode: 'GBP',
				amount: 50,
			},
			{
				currencyCode: 'GBP',
				amount: 100,
			},
			{
				currencyCode: 'GBP',
				amount: 200,
			},
			{
				currencyCode: 'AUD',
				amount: 50,
			},
			{
				currencyCode: 'AUD',
				amount: 100,
			},
			{
				currencyCode: 'AUD',
				amount: 250,
			},
			{
				currencyCode: 'SGD',
				amount: 50,
			},
			{
				currencyCode: 'SGD',
				amount: 100,
			},
			{
				currencyCode: 'SGD',
				amount: 250,
			},
			{
				currencyCode: 'INR',
				amount: 2500,
			},
			{
				currencyCode: 'INR',
				amount: 5000,
			},
			{
				currencyCode: 'INR',
				amount: 10000,
			},
			{
				currencyCode: 'AED',
				amount: 200,
			},
			{
				currencyCode: 'AED',
				amount: 500,
			},
			{
				currencyCode: 'AED',
				amount: 1000,
			},
		],
	};
	dispatch(receiveCreditsDiscountedSlabs(dummy));
	return Promise.resolve();
	// return fetch(url)
	// 	.then(response => response.json())
	// 	.then(json => {
	// 		const dummy = {
	// 			slabs: [
	// 				{
	// 					currencyCode: 'USD',
	// 					discountPercent: 10,
	// 					start: 0,
	// 					end: 100,
	// 				},
	// 				{
	// 					currencyCode: 'USD',
	// 					discountPercent: 15,
	// 					start: 100,
	// 					end: 250,
	// 				},
	// 				{
	// 					currencyCode: 'USD',
	// 					discountPercent: 20,
	// 					start: 250,
	// 					end: null,
	// 				},
	// 				{
	// 					currencyCode: 'EUR',
	// 					discountPercent: 10,
	// 					start: 0,
	// 					end: 91.15,
	// 				},
	// 				{
	// 					currencyCode: 'EUR',
	// 					discountPercent: 15,
	// 					start: 91.15,
	// 					end: 227.88,
	// 				},
	// 				{
	// 					currencyCode: 'EUR',
	// 					discountPercent: 20,
	// 					start: 227.88,
	// 					end: null,
	// 				},
	// 				{
	// 					currencyCode: 'GBP',
	// 					discountPercent: 10,
	// 					start: 0,
	// 					end: 80.61,
	// 				},
	// 				{
	// 					currencyCode: 'GBP',
	// 					discountPercent: 15,
	// 					start: 80.61,
	// 					end: 201.52,
	// 				},
	// 				{
	// 					currencyCode: 'GBP',
	// 					discountPercent: 20,
	// 					start: 201.52,
	// 					end: null,
	// 				},
	// 				{
	// 					currencyCode: 'AUD',
	// 					discountPercent: 10,
	// 					start: 0,
	// 					end: 153,
	// 				},
	// 				{
	// 					currencyCode: 'AUD',
	// 					discountPercent: 15,
	// 					start: 153,
	// 					end: 382.5,
	// 				},
	// 				{
	// 					currencyCode: 'AUD',
	// 					discountPercent: 20,
	// 					start: 382.5,
	// 					end: null,
	// 				},
	// 				{
	// 					currencyCode: 'SGD',
	// 					discountPercent: 10,
	// 					start: 0,
	// 					end: 141.27,
	// 				},
	// 				{
	// 					currencyCode: 'SGD',
	// 					discountPercent: 15,
	// 					start: 141.27,
	// 					end: 353.17,
	// 				},
	// 				{
	// 					currencyCode: 'SGD',
	// 					discountPercent: 20,
	// 					start: 353.17,
	// 					end: null,
	// 				},
	// 				{
	// 					currencyCode: 'INR',
	// 					discountPercent: 10,
	// 					start: 0,
	// 					end: 7554,
	// 				},
	// 				{
	// 					currencyCode: 'INR',
	// 					discountPercent: 15,
	// 					start: 7554,
	// 					end: 18884,
	// 				},
	// 				{
	// 					currencyCode: 'INR',
	// 					discountPercent: 20,
	// 					start: 18884,
	// 					end: null,
	// 				},
	// 				{
	// 					currencyCode: 'AED',
	// 					discountPercent: 10,
	// 					start: 0,
	// 					end: 367.32,
	// 				},
	// 				{
	// 					currencyCode: 'AED',
	// 					discountPercent: 15,
	// 					start: 367.32,
	// 					end: 918.29,
	// 				},
	// 				{
	// 					currencyCode: 'AED',
	// 					discountPercent: 20,
	// 					start: 918.29,
	// 					end: null,
	// 				},
	// 			],
	// 			denominations: [
	// 				{
	// 					currencyCode: 'USD',
	// 					amount: 50,
	// 				},
	// 				{
	// 					currencyCode: 'USD',
	// 					amount: 100,
	// 				},
	// 				{
	// 					currencyCode: 'USD',
	// 					amount: 250,
	// 				},
	// 				{
	// 					currencyCode: 'EUR',
	// 					amount: 50,
	// 				},
	// 				{
	// 					currencyCode: 'EUR',
	// 					amount: 100,
	// 				},
	// 				{
	// 					currencyCode: 'EUR',
	// 					amount: 200,
	// 				},
	// 				{
	// 					currencyCode: 'GBP',
	// 					amount: 50,
	// 				},
	// 				{
	// 					currencyCode: 'GBP',
	// 					amount: 100,
	// 				},
	// 				{
	// 					currencyCode: 'GBP',
	// 					amount: 200,
	// 				},
	// 				{
	// 					currencyCode: 'AUD',
	// 					amount: 50,
	// 				},
	// 				{
	// 					currencyCode: 'AUD',
	// 					amount: 100,
	// 				},
	// 				{
	// 					currencyCode: 'AUD',
	// 					amount: 250,
	// 				},
	// 				{
	// 					currencyCode: 'SGD',
	// 					amount: 50,
	// 				},
	// 				{
	// 					currencyCode: 'SGD',
	// 					amount: 100,
	// 				},
	// 				{
	// 					currencyCode: 'SGD',
	// 					amount: 250,
	// 				},
	// 				{
	// 					currencyCode: 'INR',
	// 					amount: 2500,
	// 				},
	// 				{
	// 					currencyCode: 'INR',
	// 					amount: 5000,
	// 				},
	// 				{
	// 					currencyCode: 'INR',
	// 					amount: 10000,
	// 				},
	// 				{
	// 					currencyCode: 'AED',
	// 					amount: 200,
	// 				},
	// 				{
	// 					currencyCode: 'AED',
	// 					amount: 500,
	// 				},
	// 				{
	// 					currencyCode: 'AED',
	// 					amount: 1000,
	// 				},
	// 			],
	// 		};
	// 		dispatch(receiveCreditsDiscountedSlabs(dummy));
	// 	})
	// 	.catch(err => {
	// 		dispatch(setAPIServerAPIStatus(url, err.status));
	// 		LogUtils.error(err);
	// 		dispatch(decrementAPICount());
	// 		notify.showNetworkError(err);
	// 	});
};
