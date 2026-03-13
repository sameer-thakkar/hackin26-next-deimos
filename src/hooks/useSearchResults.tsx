import { useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';

import { trackSearchSuggestionsViewed } from 'Utils/analytics';
import fetchWrapper from 'Utils/fetchWrapper';
import { debounce } from 'Utils/gen';
import { generateSuggestionsRequestId } from 'Utils/searchSession';
import {
	getOrderedSearchGroups,
	getSuggestionsLoadTime,
} from 'Utils/searchUtils';
import { getCurrentCity } from 'Utils/stateUtils';
import { addQueryParamsToUrl } from 'Utils/urlUtils';

import {
	SEARCH_DEBOUNCE_DELAY,
	SEARCH_ENTITY_TYPE,
	SEARCH_LOCATION,
} from 'Constants/constants';

type SearchResultsByType = {
	cityResults: Array<Object>;
	productResults: Array<Object>;
	collectionResults: Array<Object>;
	categoryResults?: Array<Object>;
	subcategoryResults?: Array<Object>;
};

/**
 * Returns the list of entity types that have at least one result,
 * used for the ENTITY_TYPES_SHOWN analytics property.
 */
const computeEntityTypesShown = ({
	cityResults,
	productResults,
	collectionResults,
	categoryResults = [],
	subcategoryResults = [],
}: SearchResultsByType): string[] => {
	const types: string[] = [];
	if (cityResults.length) types.push(SEARCH_ENTITY_TYPE.CITY);
	if (productResults.length) types.push(SEARCH_ENTITY_TYPE.PRODUCT);
	if (collectionResults.length) types.push(SEARCH_ENTITY_TYPE.COLLECTION);
	if (categoryResults.length) types.push(SEARCH_ENTITY_TYPE.CATEGORY);
	if (subcategoryResults.length) types.push(SEARCH_ENTITY_TYPE.SUBCATEGORY);
	return types;
};

/**
 * Computes the rank range (1-indexed positions) for each entity type
 * in the combined search results ordering. Uses the same ordering logic
 * as getCombinedSearchResults via getOrderedSearchGroups.
 */
const computeEntityRankRanges = ({
	cityResults,
	productResults,
	collectionResults,
	categoryResults = [],
	subcategoryResults = [],
	query,
}: SearchResultsByType & { query: string }): Record<string, number[]> => {
	const orderedGroups = getOrderedSearchGroups({
		cityResults,
		productResults,
		collectionResults,
		categoryResults,
		subcategoryResults,
		query,
	});

	const ranges: Record<string, number[]> = {};
	let rank = 1;
	for (const group of orderedGroups) {
		if (group.items.length > 0) {
			ranges[group.type] = group.items.map((_, i) => rank + i);
			rank += group.items.length;
		}
	}
	return ranges;
};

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
	const [topCategorySearchCodeResults, setTopCategorySearchCodeResults] =
		useState<Array<Object>>([]);
	const [
		topSubCategorySearchCodeResults,
		setTopSubCategorySearchCodeResults,
	] = useState<Array<Object>>([]);
	const [experimentationInfo, setExperimentationInfo] = useState<
		IExperimentationInfo | undefined
	>(undefined);
	const [suggestionsRequestId, setSuggestionsRequestId] = useState<
		string | null
	>(null);
	const currentCity = useSelector(state => getCurrentCity(state));

	const clearSearchResults = () => {
		setTopCitySearchCodeResults([]);
		setTopProductSearchCodeResults([]);
		setTopCollectionsSearchCodeResults([]);
		setTopCategorySearchCodeResults([]);
		setTopSubCategorySearchCodeResults([]);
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

		const requestId = generateSuggestionsRequestId();
		setSuggestionsRequestId(requestId);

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

					const categoryResults = results.find(
						({ type }: { type: string }) => type === 'CATEGORY',
					);
					if (categoryResults)
						setTopCategorySearchCodeResults(categoryResults.values);

					const subcategoryResults = results.find(
						({ type }: { type: string }) => type === 'SUBCATEGORY',
					);
					if (subcategoryResults)
						setTopSubCategorySearchCodeResults(
							subcategoryResults.values,
						);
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
			const resultsByType = {
				cityResults: topCitySearchCodeResults,
				productResults: topProductSearchCodeResults,
				collectionResults: topCollectionsSearchCodeResults,
				categoryResults: topCategorySearchCodeResults,
				subcategoryResults: topSubCategorySearchCodeResults,
			};
			const entityTypesShown = computeEntityTypesShown(resultsByType);
			const entityRankRanges = computeEntityRankRanges({
				...resultsByType,
				query: searchQuery,
			});
			trackSearchSuggestionsViewed({
				searchLocation: SEARCH_LOCATION.TOP,
				query: searchQuery,
				loadTime: getSuggestionsLoadTime(startTime),
				cityResultsLength: topCitySearchCodeResults.length,
				productResultsLength: topProductSearchCodeResults.length,
				collectionResultsLength: topCollectionsSearchCodeResults.length,
				categoryResultsLength: topCategorySearchCodeResults.length,
				subcategoryResultsLength:
					topSubCategorySearchCodeResults.length,
				experimentationInfo,
				suggestionsRequestId: suggestionsRequestId || '',
				entityTypesShown,
				entityRankRanges,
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
		topCategorySearchCodeResults.length,
		topSubCategorySearchCodeResults.length,
		experimentationInfo,
		suggestionsRequestId,
	]);

	return {
		isFetchingResults,
		topCitySearchCodeResults,
		topProductSearchCodeResults,
		topCollectionsSearchCodeResults,
		experimentationInfo,
		suggestionsRequestId,
	};
};

export default useNativeSearch;
