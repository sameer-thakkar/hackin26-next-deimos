import { type MutableRefObject, useRef } from 'react';
import type { TPoi } from 'Zustand/entityTypes/poi';
import { shallow } from 'zustand/shallow';
import { useZStore } from 'Zustand/ZustandProvider';

import { useAppSelector } from 'Hooks/useAppSelector';
import { useFetchQuery } from 'Hooks/useFetchQuery';
import { getCurrentLanguageCode, isBot } from 'Utils/stateUtils';

type TUsePoisByCollectionIdOptions = {
	collectionId: string;
	language?: string;
	content?: boolean;
	location?: boolean;
	operatingSchedules?: boolean;
	fetchRef?: MutableRefObject<boolean>;
};

type TUsePoisByCollectionIdReturn = {
	pois: TPoi[];
	loading: boolean;
	error: Error | null;
};

/**
 * Reusable hook to fetch and retrieve POIs (Points of Interest) by collection ID.
 *
 * This hook manages fetching POIs from the zustand store and provides loading states.
 * It automatically extracts POIs from the store based on the collection ID and
 * handles conditional fetching when data is not already available.
 *
 * @param {TUsePoisByCollectionIdOptions} options - Configuration options
 * @param {string} options.collectionId - The collection ID to fetch POIs for
 * @param {string} [options.language] - Language code (defaults to current language from Redux)
 * @param {boolean} [options.content=true] - Whether to fetch content data
 * @param {boolean} [options.location=true] - Whether to fetch location data
 * @param {boolean} [options.operatingSchedules=true] - Whether to fetch operating schedules
 *
 * @returns {TUsePoisByCollectionIdReturn} Object containing POIs array, loading state, and error
 *
 * @remarks
 * - When multiple components on the same page need the same POI data, pass a shared
 *   `fetchRef` so only the first instance triggers the network call. The hook will
 *   set `fetchRef.current = true` right before starting the fetch and skip subsequent
 *   calls once the flag is set.
 * - The `fetchRef` is optional; omit it when a single component controls data fetching.
 *
 * @example
 * ```tsx
 * const { pois, loading, error } = usePoisByCollectionId({
 *   collectionId: '123',
 *   language: 'en',
 *   content: true,
 *   location: true,
 *   operatingSchedules: true,
 * });
 * ```
 */
export const usePoisByCollectionId = (
	options: TUsePoisByCollectionIdOptions,
): TUsePoisByCollectionIdReturn => {
	const {
		collectionId,
		content = true,
		location = true,
		operatingSchedules = true,
		fetchRef,
	} = options;
	const lang = useAppSelector(getCurrentLanguageCode);
	const isBotRequest = useAppSelector(isBot);
	const language = options.language ?? lang;

	// Get POI IDs from store
	const poiIds = useZStore(
		state => state.poiIdsByCollectionId[collectionId],
		shallow,
	);

	// Get dataLoaded flag from store
	const dataLoaded = useZStore(
		state => state.poiDataLoadedByCollectionId[collectionId] ?? false,
		shallow,
	);

	// Get POIs from store
	const pois = useZStore(
		state => poiIds?.map(id => state.pois[id]).filter(Boolean) ?? [],
		shallow,
	);

	const loadPoisByCollectionId = useZStore(
		state => state.loadPoisByCollectionId,
	);

	const localFetchRef = useRef(false);
	const loaderRef = useRef(loadPoisByCollectionId);

	// Reset fetch flags when the store is recreated (e.g. language change
	// triggers route change which recreates the zustand store, producing
	// a new loader reference).
	if (loaderRef.current !== loadPoisByCollectionId) {
		loaderRef.current = loadPoisByCollectionId;
		localFetchRef.current = false;
		if (fetchRef) {
			fetchRef.current = false;
		}
	}

	const hasFetchTriggered = fetchRef?.current || localFetchRef.current;
	const shouldFetch = !isBotRequest && !hasFetchTriggered && !dataLoaded;

	// Set flags synchronously to prevent duplicate fetches when multiple
	// components mount simultaneously and read the ref before any effect runs.
	if (shouldFetch) {
		if (fetchRef) {
			fetchRef.current = true;
		}
		localFetchRef.current = true;
	}

	const { error } = useFetchQuery(
		[collectionId, language, content, location, operatingSchedules],
		() => {
			return loadPoisByCollectionId({
				collectionId,
				language,
				content,
				location,
				operatingSchedules,
			});
		},
		{ enabled: shouldFetch },
	);

	return {
		pois,
		loading: !isBotRequest ? !dataLoaded : false,
		error: error as Error | null,
	};
};
