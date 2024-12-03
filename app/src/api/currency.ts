import { getApiCDNBaseUrlV2 } from 'app/src/utils/url';

import { notify } from 'Components/common/notify';

import { isServer } from 'Utils/envUtils';
import { error } from 'Utils/logUtils';

import fetch from '../utils/fetch';

export type TCurrency = {
	code: string;
	currencyName: string;
	symbol: string;
	localSymbol: string;
	precision: number;
	currency: string;
};

export type TCurrencies = Array<TCurrency>;

type TCountryCurrency = {
	country: string;
	hasSupportedCurrency: boolean;
	currency: TCurrency;
};

export const fetchUserLocationCurrency = ({
	countryCode,
}: {
	countryCode: string;
}): Promise<TCurrency | null> => {
	// do we want to support this for non Headout.com white labeled sites?
	const url = `${getApiCDNBaseUrlV2()}/api/v1/currency?country=${countryCode}`;

	return fetch(url)
		.then(response => response.json())
		.then((json: TCountryCurrency) => {
			const { hasSupportedCurrency, currency } = json;
			if (!hasSupportedCurrency) return null;

			return currency;
		})
		.catch(err => {
			error(err);
			if (!isServer()) {
				notify.showNetworkError(err);
			}
			return null;
		});
};

export const fetchCurrencies = ({
	cookieCurrency,
	countryCode,
	currencyFromUrl,
	skipLocationBased = false,
}: {
	cookieCurrency?: string;
	countryCode?: string;
	currencyFromUrl?: string;
	skipLocationBased?: boolean;
}): Promise<[TCurrencies, TCurrency | null]> => {
	const fetchCurrencyMap = (): Promise<TCurrencies> => {
		const url = `${getApiCDNBaseUrlV2()}/api/v1/currency/list`;

		return fetch(url)
			.then(response => response.json())
			.then(json => json)
			.catch(err => {
				error(err);
				if (!isServer()) {
					notify.showNetworkError(err);
				}
			});
	};

	const fetchPromisesArr: Array<
		() => Promise<TCurrencies> | Promise<TCurrency | null>
	> = [fetchCurrencyMap];

	if (
		!skipLocationBased &&
		!currencyFromUrl &&
		!cookieCurrency &&
		countryCode
	) {
		fetchPromisesArr.push(() => fetchUserLocationCurrency({ countryCode }));
	}
	return Promise.all(fetchPromisesArr.map(fn => fn())) as ReturnType<
		typeof fetchCurrencies
	>;
};
