/**
 * This files contains promise based resolver for get initialProps.
 * To reduce TTFB - Time to first byte
 * The promises are initiated by getInitialProps and awaited all at once.
 */

/**Store imports**/
import { changeLanguage } from 'Actions/language';
import { fetchCities } from 'Thunks/city';
import { fetchCurrencies } from 'Thunks/currency';
import { fetchLanguages } from 'Thunks/language';
import { fetchCategoriesByCityCodeWithDepth } from 'Thunks/category';
import { setUserAgent } from 'Actions/device';
import { changeCity } from 'Actions/city';
import { changeCurrency } from 'Actions/currency';
import { changeUserProfileType } from 'Actions/user';
import { getDomainConfig } from 'Thunks/domain';

/**Utils**/
import StateUtils from 'Utils/stateUtils';
import { getApiString } from 'Utils/urlUtils';

import { COOKIE } from 'Constants/constants';
import { ProfileType } from 'Models/user';

import { redirectTo } from 'Utils/redirectUtils';

export const fetchCategoriesByCurrentCity = async (query, store) => {
	const cityCode =
		getApiString(query.city || '') ||
		StateUtils.getCurrentCityCode(store.getState()) ||
		'';
	if (cityCode) {
		await store.dispatch(
			fetchCategoriesByCityCodeWithDepth({
				cityCode,
				depth: 3,
				lang: query.lang,
			}),
		);
	}
};

export const fetchConfigForDomain = async (host, store) => {
	const domainConfig = getDomainConfig(host);
	await store.dispatch(domainConfig);
};

export const updateUserAgent = async (store, userAgent, host) => {
	await store.dispatch(
		setUserAgent({
			userAgent,
			host,
		}),
	);
};

export const updateUserProfile = async (store, cookies) => {
	await store.dispatch(
		changeUserProfileType({
			userProfileType:
				cookies[COOKIE.USER_PROFILE_TYPE] || ProfileType.ANONYMOUS,
		}),
	);
};

export const updateCurrentCity = async (cookies, store, ctx) => {
	if (cookies[COOKIE.CURRENT_CITY_CODE]) {
		await store.dispatch(
			changeCity({
				cityCode: cookies[COOKIE.CURRENT_CITY_CODE] || 'ROME',
				context: ctx,
			}),
		);
	}
};

export const updateCurrency = async (store, cookies, ctx) => {
	await store.dispatch(
		changeCurrency({
			currencyCode: cookies[COOKIE.CURRENT_CURRENCY] || 'USD',
			context: ctx,
		}),
	);
};

export const fetchCitiesForStore = async store => {
	await store.dispatch(fetchCities());
};

export const fetchCurrenciesForStore = async store => {
	await store.dispatch(fetchCurrencies());
};

export const fetchLanguagesForStore = async store => {
	await store.dispatch(fetchLanguages());
};

export const updateAndHandleLanguage = async (
	paramLang,
	store,
	ctx,
	cookieLang,
	queryLang,
	res,
	location,
) => {
	if (paramLang) {
		await store.dispatch(
			changeLanguage({
				code: paramLang,
				context: ctx,
			}),
		);
	}
	if (paramLang !== cookieLang) {
		if (paramLang && !queryLang) {
			await store.dispatch(
				changeLanguage({
					code: paramLang,
					context: ctx,
				}),
			);
		}
		if (cookieLang !== 'en' && !paramLang) {
			await store.dispatch(
				changeLanguage({
					code: cookieLang,
					context: ctx,
				}),
			);

			redirectTo(res, `/${cookieLang}${location.asPath}`);
		}
	}
};
