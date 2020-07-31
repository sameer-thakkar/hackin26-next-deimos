import { getCurrencyFromUrl, getLanguageFromUrl } from './urlUtils';
import { hasValidCurrencyCode, hasValidLanguageCode } from './bookingFlowUtils';
import EnvUtils from './envUtils';
import { ACTIVE_LANGUAGE_CODES } from 'Constants/constants';

export const getPostRequest = (postData = {}) => ({
	method: 'POST',
	headers: {
		Accept: 'application/json',
		'Content-Type': 'application/json',
	},
	body: JSON.stringify(postData),
});

export const getPutRequest = (putData = {}) => ({
	method: 'PUT',
	headers: {
		Accept: 'application/json',
		'Content-Type': 'application/json',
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

export const getApiLanguageParameter = currentLanguageCode => {
	const languageFromUrl =
		!EnvUtils.isServer() && getLanguageFromUrl(window.location);
	const languageCode = hasValidLanguageCode(
		languageFromUrl,
		currentLanguageCode,
	)
		? languageFromUrl
		: currentLanguageCode;
	const validatedLanguageCode = ACTIVE_LANGUAGE_CODES.includes(languageCode)
		? languageCode
		: '';
	return validatedLanguageCode ? `&language=${validatedLanguageCode}` : '';
};

export const getApiCurrencyParameter = currentCurrencyCode => {
	const currencyFromUrl =
		!EnvUtils.isServer() && getCurrencyFromUrl(window.location);
	const currencyCode = hasValidCurrencyCode(
		currencyFromUrl,
		currentCurrencyCode,
	)
		? currencyFromUrl
		: currentCurrencyCode;
	return currencyCode ? `&currency=${currencyCode}` : '';
};
