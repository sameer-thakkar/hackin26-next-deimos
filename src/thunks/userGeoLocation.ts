import { getCurrentCountryCode as getZCurrentCountryCode } from 'Zustand/slices/cities/utils';

import fetch from 'Utils/fetchWrapper';
import { error } from 'Utils/logUtils';
import { getCurrencyCodesList } from 'Utils/stateUtils';
import { getApiBaseUrl } from 'Utils/urlUtils';

import { changeLocationCurrency } from 'Actions/currency';
import {
	receivedUserCountry,
	requestUserCountry,
} from 'Actions/userGeoLocation';

export const fetchUserGeoLocation =
	() => async (dispatch: any, getState: any) => {
		const url = `${getApiBaseUrl()}/api/v2/geolocate/city`;

		dispatch(requestUserCountry());
		const currentCountryCode = getZCurrentCountryCode(getState()) ?? null;

		try {
			const response = await fetch(url);

			const json = await response.json();

			const country = json.currentCountry?.code || currentCountryCode;
			const currencyCode = json.currentCountry?.currency?.code;

			dispatch(receivedUserCountry(country, currentCountryCode));

			const locationCurrency =
				getState()?.currencies?.locationCurrencyCode;
			if (
				!locationCurrency &&
				getCurrencyCodesList(getState()).includes(currencyCode)
			) {
				dispatch(changeLocationCurrency({ currencyCode }));
			}
		} catch (err) {
			error(err);
			dispatch(
				receivedUserCountry(currentCountryCode, currentCountryCode),
			);
		}
	};
