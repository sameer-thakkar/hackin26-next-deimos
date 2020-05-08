import { decrementAPICount } from 'Actions/apiCount';
import {
	requestCreditsDiscountedSlabs,
	receiveCreditsDiscountedSlabs,
} from 'Actions/creditsDiscountedSlabs';
import fetch from 'Utils/fetchWrapper';
import LogUtils from 'Utils/logUtils';
import { getApiCDNBaseUrl } from 'Utils/urlUtils';
import { notify } from 'Components/core/common/notify';
import StateUtils from 'Utils/stateUtils';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';

export const fetchCreditsDiscountedSlabs = () => (dispatch, getState) => {
	// const url = `${getApiCDNBaseUrl({
	// 	state: getState(),
	// })}/api/v1/credits/graded_discounts`;
	const url = `${getApiCDNBaseUrl({
		state: getState(),
	})}/api/v2/city/list`;
	//if (!StateUtils.shouldFetch(getState(), url, 120)) return Promise.resolve();
	dispatch(requestCreditsDiscountedSlabs());

	return fetch(url)
		.then(response => response.json())
		.then(json => {
			const dummy = {
				slabs: [
					{
						currencyCode: 'USD',
						discountPercent: 10.0,
						end: 50,
						start: 0,
					},
					{
						currencyCode: 'USD',
						discountPercent: 15.0,
						end: 100,
						start: 50,
					},
					{
						currencyCode: 'USD',
						discountPercent: 20,
						end: 200,
						start: 100,
					},
					{
						currencyCode: 'EUR',
						discountPercent: 10.0,
						end: 50,
						start: 0,
					},
					{
						currencyCode: 'EUR',
						discountPercent: 15.0,
						end: 100,
						start: 50,
					},
					{
						currencyCode: 'EUR',
						discountPercent: 20,
						end: 200,
						start: 100,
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
						amount: 200,
					},
					{
						currencyCode: 'EUR',
						amount: 52,
					},
					{
						currencyCode: 'EUR',
						amount: 102,
					},
					{
						currencyCode: 'EUR',
						amount: 202,
					},
				],
			};
			dispatch(receiveCreditsDiscountedSlabs(dummy));
		})
		.catch(err => {
			dispatch(setAPIServerAPIStatus(url, err.status));
			LogUtils.error(err);
			dispatch(decrementAPICount());
			notify.showNetworkError(err);
		});
};
