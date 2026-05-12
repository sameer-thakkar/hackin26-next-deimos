import Cookies from 'js-cookie';

import {
	getChannel,
	getEncodedTTDPromoDetails,
	getUserCountryCode,
} from 'Utils/stateUtils';

import {
	ACTIVE_LANGUAGE_CODES,
	COOKIE,
	CUSTOM_HEADER,
	HEADER,
} from 'Constants/constants';
import { EXPERIMENT_NAMES, VARIANTS } from 'Constants/experiments';

import { hasValidCurrencyCode, hasValidLanguageCode } from './bookingFlowUtils';
import { isServer } from './envUtils';
import { getCurrencyFromUrl, getLanguageFromUrl } from './urlUtils';

export const getPostRequest = (postData = {}, headers = {}) => ({
	method: 'POST',
	headers: {
		Accept: 'application/json',
		'Content-Type': 'application/json',
		...headers,
	},
	body: JSON.stringify(postData),
});

export const getPutRequest = (putData = {}, headers = {}) => ({
	method: 'PUT',
	headers: {
		Accept: 'application/json',
		'Content-Type': 'application/json',
		...headers,
	},
	body: JSON.stringify(putData),
});

export const getPatchRequest = (patchData = {}) => ({
	method: 'PATCH',
	headers: {
		Accept: 'application/json',
		'Content-Type': 'application/json',
	},
	body: JSON.stringify(patchData),
});

export const getDeleteRequest = () => ({
	method: 'DELETE',
	body: null,
});

export const getApiLanguageParameterValue = (
	currentLanguageCode: string,
	langUpperCase?: boolean,
) => {
	const languageFromUrl = !isServer() && getLanguageFromUrl(window.location);
	const normalizedLanguageFromUrl =
		typeof languageFromUrl === 'string'
			? languageFromUrl.toLowerCase()
			: languageFromUrl;
	const normalizedCurrentLanguageCode =
		typeof currentLanguageCode === 'string'
			? currentLanguageCode.toLowerCase()
			: currentLanguageCode;
	const languageCode = hasValidLanguageCode(
		normalizedLanguageFromUrl,
		normalizedCurrentLanguageCode,
	)
		? normalizedLanguageFromUrl
		: normalizedCurrentLanguageCode;
	let validatedLanguageCode =
		ACTIVE_LANGUAGE_CODES.includes(languageCode) && languageCode !== 'ar'
			? languageCode
			: '';
	if (langUpperCase)
		validatedLanguageCode = validatedLanguageCode.toUpperCase();
	return validatedLanguageCode;
};

export const getApiLanguageParameter = (
	currentLanguageCode: string,
	langUpperCase?: boolean,
) => {
	const validatedLanguageCode = getApiLanguageParameterValue(
		currentLanguageCode,
		langUpperCase,
	);
	return validatedLanguageCode ? `&language=${validatedLanguageCode}` : '';
};

export const getApiCurrencyParameterValue = (
	state: any,
	currentCurrencyCode: string,
) => {
	const currencyFromUrl = !isServer() && getCurrencyFromUrl(window.location);
	const currencyCode = hasValidCurrencyCode({
		state,
		currency: currencyFromUrl,
		currentCurrencyCode,
	})
		? currencyFromUrl
		: currentCurrencyCode;

	return currencyCode;
};

export const getApiCurrencyParameter = (
	state: any,
	currentCurrencyCode: string,
) => {
	const currencyCode = getApiCurrencyParameterValue(
		state,
		currentCurrencyCode,
	);
	return currencyCode ? `&currency=${currencyCode}` : '';
};

export const getBaseRequestOptions = (
	state: any,
	baseOptions: RequestInit = {},
) => {
	const headers = new Headers(baseOptions?.headers || {});

	const ttdPromoDetails = getEncodedTTDPromoDetails(state);
	const country = getUserCountryCode(state);
	if (country) headers.set(CUSTOM_HEADER.FORWARDED_COUNTRY_CODE, country);

	const channel = getChannel(state);
	if (ttdPromoDetails?.length) {
		headers.set(CUSTOM_HEADER.PROMO_DETAILS, ttdPromoDetails);
	}
	if (channel) {
		headers.set(CUSTOM_HEADER.CHANNEL, channel);
	}

	return Object.assign({}, baseOptions, { headers });
};

/** Country code from request context: server = CloudFront header, client = cookie */
export const getCountryCodeFromRequestContext = (
	reqHeaders: Record<string, string>,
	state: any,
): string | undefined => {
	const countryCode = getUserCountryCode(state);
	if (countryCode) return countryCode;
	const raw =
		typeof window === 'undefined'
			? reqHeaders[HEADER.CLOUDFRONT_COUNTRY_CODE]
			: Cookies.get(COOKIE.COUNTRY_CODE);
	return typeof raw === 'string' ? raw : undefined;
};

/** Whether the forwarded country header is already set (case-insensitive) */
export const hasForwardedCountryHeader = (
	reqHeaders: Record<string, string>,
): boolean =>
	Object.keys(reqHeaders).some(
		key =>
			key.toLowerCase() ===
			CUSTOM_HEADER.FORWARDED_COUNTRY_CODE.toLowerCase(),
	);

/** Applies UK Extra Charge experiment headers when in treatment (mutates reqHeaders). */
export const addUkExtraChargeExperimentHeaders = (
	reqHeaders: Record<string, string>,
	experiments: Record<string, string> | null | undefined,
	state: any,
): void => {
	if (!experiments) return;
	try {
		const bucket = experiments[EXPERIMENT_NAMES.UK_EXTRA_CHARGE_EXPERIMENT];
		if (bucket !== VARIANTS.TREATMENT) return;

		reqHeaders[CUSTOM_HEADER.UK_EXTRA_CHARGE_PRICE_TRANSPARENCY_HEADER] =
			'true';

		const countryCode = getCountryCodeFromRequestContext(reqHeaders, state);
		if (countryCode && !hasForwardedCountryHeader(reqHeaders)) {
			reqHeaders[CUSTOM_HEADER.FORWARDED_COUNTRY_CODE] = countryCode;
		}
	} catch {
		// Silently fail
	}
};
