/**
 * This file contains utility functions and hooks related to cart recommendations.
 * - `fetchCartRecommendations`: Fetches cart recommendations from the API based on tour group ID, currency, language, and location.
 * - `useCartRecommendations`: Custom React hook to manage fetching and state handling of cart recommendations using Redux and React Query.
 */

import { useCallback, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useQuery } from '@tanstack/react-query';
import cookie from 'nookies';

import { notify } from 'Components/common/notify';

import { ENDPOINTS } from 'Utils/apiEndpoints';
import { getFormattedCartRecommendationUrl } from 'Utils/crossSell/baseUtils';
import type { MCrossSellRecommendations } from 'Utils/crossSell/types';
import {
	getApiCurrencyParameter,
	getApiLanguageParameter,
} from 'Utils/fetchUtils';
import { error as logError } from 'Utils/logUtils';
import { QUERY_KEYS } from 'Utils/queryClient';
import { getCurrentCurrency, getCurrentLanguageCode } from 'Utils/stateUtils';
import { getApiCDNBaseUrl } from 'Utils/urlUtils';

import { setCartRecommendationsData } from 'Actions/cart';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';

import { COOKIE } from 'Constants/constants';

const RECOMMENDATION_API_LOCATION_PARAM = 'select-page';
const RECOMMENDATION_API_LOCATION_CROSS_SELL = 'select-page-cross-sell';
const RECOMMENDATIONS_API_LOCATION_ADD_ON = 'select-page-add-on';

/**
 * Fetches cart recommendations from the API.
 *
 * @param {Object} state - The current application state.
 * @param {number} tourGroupId - The ID of the tour group for which recommendations are fetched.
 * @param {string} currencyCode - The currency code for API request.
 * @param {string} language - The language code for API request.
 * @param {string} [location=RECOMMENDATION_API_LOCATION_PARAM] - The location parameter for API request.
 * @param {any} [req] - Optional additional request parameters.
 * @returns {Promise<MCrossSellRecommendations.ICrossSellRecommendations | null>} - A promise resolving to cart recommendations or null if tourGroupId is not provided.
 */
export const fetchCartRecommendations = async (
	state: any,
	tourGroupId: string | number,
	currencyCode: string,
	language: string,
	location: string = RECOMMENDATION_API_LOCATION_PARAM,
	req?: any,
): Promise<MCrossSellRecommendations.ICrossSellRecommendations | null> => {
	if (!tourGroupId) {
		return null;
	}

	const currencyParam = getApiCurrencyParameter(state, currencyCode);
	const languageParam = getApiLanguageParameter(language);
	const tourGroupParam = `?tour-group-id=${tourGroupId}`;
	const locationParam = `&location=${location}`;

	const hostName = getApiCDNBaseUrl(state);
	const fetchUrl = getFormattedCartRecommendationUrl({
		hostName,
		tourGroupParam,
		languageParam,
		locationParam,
		currencyParam,
	});

	const options = {
		method: 'GET',
		headers: {
			...(req ? { cookie: req?.header?.cookie } : {}),
		},
	};

	const recommendationDataJSON = await fetch(fetchUrl, options);
	const recommendationData = await recommendationDataJSON.json();

	return recommendationData;
};

/**
 * Custom hook to manage fetching and state handling of cart recommendations.
 * @param {number} tourGroupId - The ID of the tour group for which recommendations are fetched.
 * @param {boolean} isAddOnFlow - Helps in fetching related recommendations
 * @returns {Object} - Object containing loading, error state, and function for refetching recommendations.
 */
export const useCartRecommendations = (
	tourGroupId: string | number,
	isAddOnFlow: boolean = false,
) => {
	const dispatch = useDispatch();
	const { stateCurrencyCode, language, state } = useSelector(state => {
		return {
			stateCurrencyCode: getCurrentCurrency(state),
			language: getCurrentLanguageCode(state) ?? 'en',
			state,
		};
	});

	const cookies = cookie.get();
	const cookieCurrency = cookies[COOKIE.CURRENT_CURRENCY];
	const currentCurrencyCode = stateCurrencyCode || cookieCurrency || 'USD';
	const location = isAddOnFlow
		? RECOMMENDATIONS_API_LOCATION_ADD_ON
		: RECOMMENDATION_API_LOCATION_CROSS_SELL;

	const queryParamCacheKey = useMemo(
		() =>
			[tourGroupId, currentCurrencyCode, language]
				.filter(Boolean)
				.join('-'),
		[currentCurrencyCode, language, tourGroupId],
	);

	const onCartRecommendationsFetchSuccess = useCallback(
		(data: MCrossSellRecommendations.ICrossSellRecommendations) => {
			dispatch(setCartRecommendationsData({ cartRecommendations: data }));
		},
		[dispatch],
	);

	const onCartRecommendationsError = useCallback(
		(error: any) => {
			dispatch(
				setAPIServerAPIStatus(
					ENDPOINTS.CART_RECOMMENDATIONS,
					error?.status,
				),
			);
			logError(error);
			notify.showNetworkError(error);
		},
		[dispatch],
	);

	/**
	 * note - do not consume data from the hook directly,
	 * use redux store as the source of truth
	 */
	const { isLoading, isError, isFetching, isRefetching, refetch } = useQuery(
		[QUERY_KEYS.CART_RECOMMENDATIONS, queryParamCacheKey],
		() =>
			fetchCartRecommendations(
				state,
				tourGroupId,
				currentCurrencyCode,
				language,
				location,
			),
		{
			enabled: false, //we want control on our end
			refetchOnWindowFocus: false,
			cacheTime: 0,
			staleTime: 60 * 1000, //1 minute
			retry: 1,
			onSuccess: onCartRecommendationsFetchSuccess,
			onError: onCartRecommendationsError,
		},
	);

	return {
		isCartRecommendationsFetching: isFetching || isRefetching,
		isCartRecommendationsLoading: isLoading,
		isCartRecommendationsError: isError,
		refetchCartRecommendationsData: refetch,
	};
};
