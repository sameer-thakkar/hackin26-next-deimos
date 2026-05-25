import { useCallback, useEffect, useRef, useState } from 'react';
import { debounce } from 'lodash-es';

const useGooglePlaceAutocomplete = (
	query: string,
	sessionToken: google.maps.places.AutocompleteSessionToken | null,
	isGoogleMapsScriptLoaded: boolean,
	showPredictions: boolean,
	shouldFetchPredictions: boolean,
	includedRegionCodes?: string[],
	debounceDelay: number = 300,
) => {
	const [predictions, setPredictions] = useState<
		google.maps.places.AutocompleteSuggestion[] | []
	>([]);
	const [isLoading, setIsLoading] = useState(false);
	const queryRef = useRef(query);
	const sessionTokenRef = useRef(sessionToken);
	const shouldFetchPredictionsRef = useRef(shouldFetchPredictions);

	// Keep refs updated with latest values
	useEffect(() => {
		queryRef.current = query;
		sessionTokenRef.current = sessionToken;
		shouldFetchPredictionsRef.current = shouldFetchPredictions;
	}, [query, sessionToken, shouldFetchPredictions]);

	// Clear predictions when showPredictions changes to false
	useEffect(() => {
		if (!showPredictions) {
			setPredictions([]);
		}
	}, [showPredictions]);

	// Clear predictions when shouldFetchPredictions changes to false
	useEffect(() => {
		if (!shouldFetchPredictions) {
			setPredictions([]);
		}
	}, [shouldFetchPredictions]);

	const fetchPredictions = async (
		request: google.maps.places.AutocompleteRequest,
	) => {
		const currentQuery = queryRef.current;
		const currentShouldFetch = shouldFetchPredictionsRef.current;

		// Clear predictions immediately for empty queries
		if (!currentQuery.trim() || !currentShouldFetch) {
			setPredictions([]);
			return;
		}

		setIsLoading(true);
		try {
			const { suggestions } =
				await google.maps.places.AutocompleteSuggestion.fetchAutocompleteSuggestions(
					request,
				);
			// Only update predictions if the query hasn't changed during the API call
			if (currentQuery === queryRef.current) {
				setPredictions(suggestions);
			}
		} catch (error) {
			setPredictions([]);
		} finally {
			setIsLoading(false);
		}
	};

	// Create a debounced version of fetchPredictions
	const debouncedFetchPredictions = useCallback(
		debounce(fetchPredictions, debounceDelay),
		[], // Empty deps array - function is stable
	);

	useEffect(() => {
		if (
			!isGoogleMapsScriptLoaded ||
			!sessionTokenRef.current ||
			!showPredictions ||
			!shouldFetchPredictions
		)
			return;

		const request: google.maps.places.AutocompleteRequest = {
			input: query,
			sessionToken: sessionTokenRef.current,
			includedPrimaryTypes: ['establishment'],
			...(includedRegionCodes && { includedRegionCodes }),
		};

		debouncedFetchPredictions(request);

		// Cleanup function to cancel any pending debounced calls
		return () => {
			debouncedFetchPredictions.cancel();
		};
	}, [
		query,
		isGoogleMapsScriptLoaded,
		debouncedFetchPredictions,
		showPredictions,
		shouldFetchPredictions,
		includedRegionCodes,
	]);

	return {
		predictions,
		isLoading,
		setPredictions,
	};
};

export default useGooglePlaceAutocomplete;
