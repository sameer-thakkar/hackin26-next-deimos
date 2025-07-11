import { trackEvent } from 'Utils/analytics';
import { getPostRequest } from 'Utils/fetchUtils';
import fetchWrapper from 'Utils/fetchWrapper';
import { getBaseUrl } from 'Utils/urlUtils';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { AI_ITINERARY_EXPERIMENT_CITIES } from 'Constants/constants';
import { strings } from 'Constants/strings';

export const SCROLL_OFFSET = 100;

export const checkAiItineraryEligibility = (
	paramLang: string,
	cityCode: string,
) => paramLang === 'en' && AI_ITINERARY_EXPERIMENT_CITIES.includes(cityCode);

export const fetchAiItineraryData = async (
	cityCode: string,
	payload: {
		userPrompt: string;
	},
) => {
	const url = `${getBaseUrl()}/api/v3/cities/${cityCode}/ai-itineraries/`;
	const response = await fetchWrapper(url, getPostRequest(payload));
	return await response.json();
};

export const showErrorToast = (
	statusCode: number,
	setError: React.Dispatch<React.SetStateAction<string>>,
	searchQuery: string,
) => {
	let errorMessage, errorType;
	const { EXCEEDED_REQUESTS, UNRELATED_PROMPT, SOMETHING_WENT_WRONG } =
		strings.AI_ITINERARY.ERRORS;

	switch (statusCode) {
		case 429:
			errorMessage = EXCEEDED_REQUESTS;
			errorType = 'Exceeded Requests';
			break;
		case 422:
			errorMessage = UNRELATED_PROMPT;
			errorType = 'Unrelated Prompt';
			break;
		default:
			errorMessage = SOMETHING_WENT_WRONG;
			errorType = 'Generic';
	}
	setError(errorMessage);
	trackEvent({
		eventName: ANALYTICS_EVENTS.TOFU_AI_ITINERARY.AI_CONCIERGE_ERROR,
		[ANALYTICS_PROPERTIES.ERROR_TYPE]: errorType,
		[ANALYTICS_PROPERTIES.PROMPT_TEXT]: searchQuery,
	});
};
