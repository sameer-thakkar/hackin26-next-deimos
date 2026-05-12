import {
	fetchCurrencyList,
	getCurrencyListUrl,
} from 'Services/currency/fetchCurrencyList';
import { fetchLocationCurrency } from 'Services/currency/fetchLocationCurrency';

import { notify } from 'Components/common/notify';

import { isServer } from 'Utils/envUtils';
import { error } from 'Utils/logUtils';

import { decrementAPICount } from 'Actions/apiCount';
import {
	changeLocationCurrency,
	receiveCurrencies,
	requestCurrencies,
} from 'Actions/currency';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';

export const fetchCurrencies =
	({
		cookieCurrency,
		countryCode,
		currencyFromUrl,
		skipLocationBased = false,
		spanContext,
	}: {
		cookieCurrency?: string;
		countryCode?: string;
		currencyFromUrl?: string;
		skipLocationBased?: boolean;
		spanContext?: any;
	} = {}) =>
	(dispatch: any, _getState: any) => {
		dispatch(requestCurrencies());
		// eslint-disable-next-line @typescript-eslint/no-require-imports -- server-only Datadog tracer
		const tracer = isServer() ? require('dd-trace') : null;
		const activeSpan = tracer?.scope()?.active();

		const fetchCurrencyMap = () => {
			const url = getCurrencyListUrl();

			return fetchCurrencyList()
				.then(json => {
					const childSpan =
						spanContext || activeSpan
							? tracer?.startSpan('receive_currencies_list', {
									childOf: spanContext ?? activeSpan,
							  })
							: null;
					try {
						return dispatch(
							receiveCurrencies({ currenciesList: json, url }),
						);
					} finally {
						childSpan?.finish();
					}
				})
				.catch(err => {
					dispatch(
						setAPIServerAPIStatus(err?.url ?? url, err.status),
					);
					error(err);
					dispatch(decrementAPICount());
					notify.showNetworkError(err);
				});
		};

		const fetchUserLocationCurrency = () => {
			return fetchLocationCurrency({ countryCode: countryCode! })
				.then(json => {
					const { hasSupportedCurrency, currency } = json;
					if (!hasSupportedCurrency) return;

					dispatch(
						changeLocationCurrency({ currencyCode: currency.code }),
					);
				})
				.catch(err => {
					error(err);
					dispatch(decrementAPICount());
					notify.showNetworkError(err);
				});
		};

		const fetchPromisesArr = [fetchCurrencyMap];
		if (
			!skipLocationBased &&
			!currencyFromUrl &&
			!cookieCurrency &&
			countryCode
		) {
			fetchPromisesArr.push(fetchUserLocationCurrency);
		}

		return Promise.all(fetchPromisesArr.map((fn: any) => fn()));
	};
