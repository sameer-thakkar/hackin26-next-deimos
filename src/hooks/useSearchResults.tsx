import { useEffect, useRef, useState } from 'react';
import { shallowEqual } from 'react-redux';
import { getCurrentCity as getZCurrentCity } from 'Zustand/slices/cities/utils';
import { useZStore } from 'Zustand/ZustandProvider';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import { trackEvent, trackSearchSuggestionsViewed } from 'Utils/analytics';
import fetchWrapper from 'Utils/fetchWrapper';
import { debounce } from 'Utils/gen';
import { generateSuggestionsRequestId } from 'Utils/searchSession';
import {
	getSuggestionsLoadTime,
	normalizeSearchCityCode,
} from 'Utils/searchUtils';
import { getExperimentVariant } from 'Utils/stateUtils';
import { addQueryParamsToUrl } from 'Utils/urlUtils';

import { setExperimentTracked } from 'Actions/experiments';
import { getExperiments } from 'Reducers/experiments';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	CUSTOM_HEADER,
	MAX_RESULTS_SEARCH_DROPDOWN,
	MAX_SEARCH_QUERY_LENGTH,
	SEARCH_DEBOUNCE_DELAY,
	SEARCH_ENTITY_TYPE,
	SEARCH_LOCATION,
} from 'Constants/constants';
import { EXPERIMENT_NAMES } from 'Constants/experiments';

import type {
	ComputeVisibleAnalyticsResult,
	SearchApiResultItem,
	TExperimentationInfoByType,
} from './useSearchResults.types';

/**
 * Computes per-entity rank ranges and visible counts from raw API results,
 * preserving backend ordering. Handles interleaved types correctly.
 */
const computeVisibleAnalytics = ({
	rawSearchResults = [],
	maxResults,
}: {
	rawSearchResults?: Array<{ type: string; values: Array<Object> }>;
	maxResults: number;
}): ComputeVisibleAnalyticsResult => {
	const entityRankRanges: Record<string, number[]> = {};
	const visibleCounts: Record<string, number> = {};
	let rank = 1;
	let remaining = maxResults;

	for (const { type, values } of rawSearchResults) {
		const entityType =
			SEARCH_ENTITY_TYPE[type as keyof typeof SEARCH_ENTITY_TYPE] ??
			type.toLowerCase();
		const visibleCount = Math.min(values.length, remaining);
		if (visibleCount > 0) {
			const existing = entityRankRanges[entityType] ?? [];
			entityRankRanges[entityType] = [
				...existing,
				...Array.from({ length: visibleCount }, (_, i) => rank + i),
			];
			visibleCounts[entityType] =
				(visibleCounts[entityType] ?? 0) + visibleCount;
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
	const [rawSearchResults, setRawSearchResults] = useState<
		Array<{ type: string; values: Array<Object> }>
	>([]);
	const [experimentationInfoByType, setExperimentationInfoByType] = useState<
		TExperimentationInfoByType | undefined
	>(undefined);
	const [suggestionsRequestId, setSuggestionsRequestId] = useState<
		string | null
	>(null);
	const currentCity = useZStore(getZCurrentCity);
	const searchExperiments = useAppSelector(state => {
		const all = getExperiments(state);
		if (!all) return undefined;
		const entries = Object.entries(all).filter(
			([k, v]) => k.startsWith('search-') && v,
		);
		return entries.length
			? (Object.fromEntries(entries) as Record<string, string>)
			: undefined;
	}, shallowEqual);
	const searchSortCatSubCatVariant = useAppSelector(state =>
		getExperimentVariant(state, EXPERIMENT_NAMES.SEARCH_SORT_CAT_SUB_CAT),
	);
	const searchSortCatSubCatRef = useRef(searchSortCatSubCatVariant);
	searchSortCatSubCatRef.current = searchSortCatSubCatVariant;
	const trackedExperiments = useAppSelector(
		state => state?.experiments?.experimentTracked ?? {},
		shallowEqual,
	);
	const dispatch = useAppDispatch();

	// Fire "Experiment Viewed" once per search experiment when its variant becomes available.
	// TODO(tech-debt): migrate experimentTracked from Redux to Zustand (shared state with useInitialCalendarStateOnSelect).
	useEffect(() => {
		if (!searchExperiments) return;
		for (const [name, variant] of Object.entries(searchExperiments)) {
			if (variant && !trackedExperiments[name]) {
				trackEvent({
					eventName: ANALYTICS_EVENTS.EXPERIMENT_VIEWED,
					[ANALYTICS_PROPERTIES.EXPERIMENT_NAME]: name,
					[ANALYTICS_PROPERTIES.EXPERIMENT_VARIANT]: variant,
				});
				dispatch(setExperimentTracked(name));
			}
		}
	}, [searchExperiments, trackedExperiments, dispatch]);

	const clearSearchResults = () => {
		setTopCitySearchCodeResults([]);
		setTopProductSearchCodeResults([]);
		setTopCollectionsSearchCodeResults([]);
		setTopCategorySearchCodeResults([]);
		setTopSubCategorySearchCodeResults([]);
		setRawSearchResults([]);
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
		const normalizedCityCode = normalizeSearchCityCode(
			currentCity?.cityCode,
		);

		const urlBase = `${process.env.NEXT_PUBLIC_API_CDN_BASE_URL_SEARCH}/api/v3/search/`;
		const url = addQueryParamsToUrl(urlBase, {
			query: searchQuery,
			language: language.toLowerCase(),
			...(normalizedCityCode && { city: normalizedCityCode }),
		});

		const requestId = generateSuggestionsRequestId();
		setSuggestionsRequestId(requestId);

		const headers: Record<string, string> = {};
		if (searchSortCatSubCatRef.current) {
			headers[CUSTOM_HEADER.SEARCH_SORT_CAT_SUB_CAT] =
				searchSortCatSubCatRef.current;
		}

		fetchWrapper(url, { headers })
			.then(res => res.json())
			.then(res => {
				setIsFetchingResults(false);
				const safeResults: SearchApiResultItem[] = Array.isArray(
					res?.results,
				)
					? res.results
					: [];

				const expInfoByType: TExperimentationInfoByType = {};
				safeResults.forEach(
					({
						type,
						experimentationInfo: resultExpInfo,
					}: SearchApiResultItem) => {
						if (resultExpInfo) {
							expInfoByType[type] = resultExpInfo;
						}
					},
				);

				const findValues = (type: string) =>
					safeResults.find(r => r.type === type)?.values ?? [];

				setRawSearchResults(safeResults);
				setTopCitySearchCodeResults(findValues('CITY'));
				setTopProductSearchCodeResults(findValues('PRODUCT'));
				setTopCollectionsSearchCodeResults(findValues('COLLECTION'));
				setTopCategorySearchCodeResults(findValues('CATEGORY'));
				setTopSubCategorySearchCodeResults(findValues('SUBCATEGORY'));
				setExperimentationInfoByType(
					Object.keys(expInfoByType).length
						? expInfoByType
						: undefined,
				);
			})
			.catch(() => {
				setIsFetchingResults(false);
				clearSearchResults();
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
					rawSearchResults,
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
		rawSearchResults,
		experimentationInfoByType,
		suggestionsRequestId,
	]);

	return {
		isFetchingResults,
		topCitySearchCodeResults,
		topProductSearchCodeResults,
		topCollectionsSearchCodeResults,
		topCategorySearchCodeResults,
		topSubCategorySearchCodeResults,
		rawSearchResults,
		experimentationInfoByType,
		suggestionsRequestId,
	};
};

export default useNativeSearch;
