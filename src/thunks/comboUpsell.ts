import { notify } from 'Components/common/notify';

import {
	getApiCurrencyParameter,
	getApiLanguageParameter,
} from 'Utils/fetchUtils';
import { error } from 'Utils/logUtils';
import { getCurrentCurrency, getCurrentLanguageCode } from 'Utils/stateUtils';
import { getApiCDNBaseUrl } from 'Utils/urlUtils';

import {
	receiveComboUpsellData,
	requestComboUpsellData,
} from 'Actions/booking';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';

export const fetchComboUpsellData =
	({
		id: tourGroupId,
		tourId,
		lang = 'en',
		currency = 'USD',
		req,
	}: {
		id: string;
		tourId: string;
		lang: string;
		currency: string;
		req?: any;
	}) =>
	(dispatch: any, getState: any) => {
		const currencyCode =
			getCurrentCurrency(getState()) || currency || 'USD';
		const currencyParam = getApiCurrencyParameter(getState(), currencyCode);

		const currentLanguageCode = getCurrentLanguageCode(getState()) || lang;
		const currentLanguageParam =
			getApiLanguageParameter(currentLanguageCode);

		const hostName = getApiCDNBaseUrl({
			state: getState(),
		});
		const url = `${hostName}/api/v1/recommendations/combo-upsell?tour-group-id=${tourGroupId}&tour-id=${tourId}${currencyParam}${currentLanguageParam}`;

		const options = req ? { headers: { cookie: req.headers.cookie } } : {};

		dispatch(
			requestComboUpsellData({ id: tourGroupId, tourId, lang, currency }),
		);

		return fetch(url, options)
			.then(response => response.json())
			.then(comboUpsellData =>
				dispatch(
					receiveComboUpsellData({
						id: tourGroupId,
						tourId,
						lang,
						currency,
						payload: { ...comboUpsellData },
					}),
				),
			)
			.catch(err => {
				dispatch(setAPIServerAPIStatus(url, err.status));
				error(err);
				notify.showNetworkError(err);
			});
	};
