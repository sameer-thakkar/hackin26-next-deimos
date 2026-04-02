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
	MAX_RESULTS_SEARCH_DROPDOWN,
	MAX_SEARCH_QUERY_LENGTH,
	SEARCH_DEBOUNCE_DELAY,
	SEARCH_LOCATION,
} from 'Constants/constants';

import type {
	ComputeVisibleAnalyticsParams,
	ComputeVisibleAnalyticsResult,
	SearchApiResultItem,
	TExperimentationInfoByType,
} from './useSearchResults.types';

/**
 * Computes per-entity rank ranges and visible counts, limited to what
 * is actually displayed on screen (maxResults). Uses the same ordering
 * logic as getCombinedSearchResults via getOrderedSearchGroups.
 */
const computeVisibleAnalytics = ({
	cityResults,
	productResults,
	collectionResults,
	categoryResults = [],
	subcategoryResults = [],
	query,
	maxResults,
}: ComputeVisibleAnalyticsParams): ComputeVisibleAnalyticsResult => {
	const orderedGroups = getOrderedSearchGroups({
		cityResults,
		productResults,
		collectionResults,
		categoryResults,
		subcategoryResults,
		query,
	});

	const entityRankRanges: Record<string, number[]> = {};
	const visibleCounts: Record<string, number> = {};
	let rank = 1;
	let remaining = maxResults;

	for (const group of orderedGroups) {
		const visibleCount = Math.min(group.items.length, remaining);
		if (visibleCount > 0) {
			entityRankRanges[group.type] = Array.from(
				{ length: visibleCount },
				(_, i) => rank + i,
			);
			visibleCounts[group.type] = visibleCount;
			rank += visibleCount;
			remaining -= visibleCount;
		}
	}

	return { entityRankRanges, visibleCounts };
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
	const [experimentationInfoByType, setExperimentationInfoByType] = useState<
		TExperimentationInfoByType | undefined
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
		setExperimentationInfoByType(undefined);
	};

	const fetchSearchResults = () => {
		if (searchQuery?.length > MAX_SEARCH_QUERY_LENGTH) {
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
				const { results } = res;

				const expInfoByType: TExperimentationInfoByType = {};
				if (results.length) {
					results.forEach(
						({
							type,
							experimentationInfo: resultExpInfo,
						}: SearchApiResultItem) => {
							if (resultExpInfo) {
								expInfoByType[type] = resultExpInfo;
							}
						},
					);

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
				setExperimentationInfoByType(
					Object.keys(expInfoByType).length
						? expInfoByType
						: undefined,
				);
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
			const { entityRankRanges, visibleCounts } = computeVisibleAnalytics(
				{
					cityResults: topCitySearchCodeResults,
					productResults: topProductSearchCodeResults,
					collectionResults: topCollectionsSearchCodeResults,
					categoryResults: topCategorySearchCodeResults,
					subcategoryResults: topSubCategorySearchCodeResults,
					query: searchQuery,
					maxResults: MAX_RESULTS_SEARCH_DROPDOWN,
				},
			);
			trackSearchSuggestionsViewed({
				searchLocation: SEARCH_LOCATION.TOP,
				query: searchQuery,
				loadTime: getSuggestionsLoadTime(startTime),
				visibleCounts,
				experimentationInfoByType,
				suggestionsRequestId: suggestionsRequestId || '',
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
		experimentationInfoByType,
		suggestionsRequestId,
	]);

	return {
		isFetchingResults,
		topCitySearchCodeResults,
		topProductSearchCodeResults,
		topCollectionsSearchCodeResults,
		experimentationInfoByType,
		suggestionsRequestId,
	};
};

export default useNativeSearch;
