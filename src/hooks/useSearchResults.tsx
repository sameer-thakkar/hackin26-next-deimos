import { useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';

import { trackSearchSuggestionsViewed } from 'Utils/analytics';
import fetchWrapper from 'Utils/fetchWrapper';
import { debounce } from 'Utils/gen';
import { getSuggestionsLoadTime } from 'Utils/searchUtils';
import { getCurrentCity } from 'Utils/stateUtils';
import { addQueryParamsToUrl } from 'Utils/urlUtils';

import { SEARCH_DEBOUNCE_DELAY, SEARCH_LOCATION } from 'Constants/constants';

const useNativeSearch = (searchQuery: string, language = 'en') => {
	const prevSearchQuery = useRef(searchQuery);

	const [startTime, setStartTime] = useState(0);
	const [shouldTrack, setShouldTrack] = useState(false);

	const [isFetchingResults, setIsFetchingResults] = useState(false);
	const [topCitySearchCodeResults, setTopCitySearchCodeResults] = useState<
		Array<Object>
	>([]);
	const [topProductSearchCodeResults, setTopProductSearchCodeResults] =
		useState<Array<Object>>([]);
	const [
		topCollectionsSearchCodeResults,
		setTopCollectionsSearchCodeResults,
	] = useState<Array<Object>>([]);
	const [experimentationInfo, setExperimentationInfo] = useState<
		IExperimentationInfo | undefined
	>(undefined);
	const currentCity = useSelector(state => getCurrentCity(state));

	const clearSearchResults = () => {
		setTopCitySearchCodeResults([]);
		setTopProductSearchCodeResults([]);
		setTopCollectionsSearchCodeResults([]);
		setExperimentationInfo(undefined);
	};

	const fetchSearchResults = () => {
		// Check if query is longer than 30 characters and skip API call
		if (searchQuery?.length > 30) {
			setIsFetchingResults(false);
			clearSearchResults();
			return;
		}

		setStartTime(Date.now());
		setShouldTrack(true);

		const urlBase = `${process.env.NEXT_PUBLIC_API_CDN_BASE_URL_SEARCH}/api/v3/search/`;
		const url = addQueryParamsToUrl(urlBase, {
			query: searchQuery,
			language: language.toLowerCase(),
			...(currentCity?.cityCode && { city: currentCity?.cityCode }),
		});

		fetchWrapper(url)
			.then(res => res.json())
			.then(res => {
				setIsFetchingResults(false);
				const { results, experimentationInfo: expInfo } = res;
				// Always update experimentationInfo to reflect current response
				setExperimentationInfo(expInfo);
				if (results.length) {
					const cityResults = results.find(
						({ type }: { type: string }) => type === 'CITY',
					);
					if (cityResults)
						setTopCitySearchCodeResults(cityResults.values);

					const collectionResults = results.find(
						({ type }: { type: string }) => type === 'COLLECTION',
					);
					if (collectionResults)
						setTopCollectionsSearchCodeResults(
							collectionResults.values,
						);

					const productResults = results.find(
						({ type }: { type: string }) => type === 'PRODUCT',
					);
					if (productResults)
						setTopProductSearchCodeResults(productResults.values);
				}
			})
			.catch(() => {
				setIsFetchingResults(false);
			});
	};

	useEffect(() => {
		const debouncedFetchSearchResults = debounce(
			fetchSearchResults,
			SEARCH_DEBOUNCE_DELAY,
		);

		if (searchQuery.length > 0) {
			setIsFetchingResults(true);

			// If query was empty before, fetch immediately
			!prevSearchQuery.current
				? fetchSearchResults()
				: debouncedFetchSearchResults();
		} else {
			clearSearchResults();
		}

		prevSearchQuery.current = searchQuery;
		return () => {
			debouncedFetchSearchResults.cancel();
		};
	}, [searchQuery]);

	useEffect(() => {
		if (!isFetchingResults && searchQuery && shouldTrack) {
			trackSearchSuggestionsViewed({
				searchLocation: SEARCH_LOCATION.TOP,
				query: searchQuery,
				loadTime: getSuggestionsLoadTime(startTime),
				cityResultsLength: topCitySearchCodeResults.length,
				productResultsLength: topProductSearchCodeResults.length,
				collectionResultsLength: topCollectionsSearchCodeResults.length,
				experimentationInfo,
			});
			setShouldTrack(false);
		}
	}, [
		isFetchingResults,
		searchQuery,
		shouldTrack,
		startTime,
		topCitySearchCodeResults.length,
		topCollectionsSearchCodeResults.length,
		topProductSearchCodeResults.length,
		experimentationInfo,
	]);

	return {
		isFetchingResults,
		topCitySearchCodeResults,
		topProductSearchCodeResults,
		topCollectionsSearchCodeResults,
		experimentationInfo,
	};
};

export default useNativeSearch;
