import type { TReview } from 'Zustand/entityTypes/review';
import { getCurrentCityCode } from 'Zustand/slices/cities/utils';
import { generateCollectionReviewKey } from 'Zustand/slices/reviewList/utils';
import { useZStore } from 'Zustand/ZustandProvider';

import { useAppSelector } from 'Hooks/useAppSelector';
import { useFetchQuery } from 'Hooks/useFetchQuery';
import { getCurrentLanguageCode } from 'Utils/stateUtils';

type TUseCollectionReviewsReturn = {
	reviews: TReview[];
	total: number;
	loading: boolean;
	dataLoaded: boolean;
	error: Error | null;
};

/**
 * Custom hook to fetch and manage collection reviews using Zustand
 *
 * @param collectionId - The ID of the collection to fetch reviews for
 * @returns Object containing reviews array, total count, and loading state
 */
export const useCollectionReviews = (
	collectionId: string,
): TUseCollectionReviewsReturn => {
	const lang = useAppSelector(getCurrentLanguageCode);
	const currentCityCode = useZStore(getCurrentCityCode);

	// Get Zustand loader function
	const loadReviewsByCollection = useZStore(
		state => state.loadReviewsByCollection,
	);

	// Get reviews data from Zustand store
	const reviewListKey = generateCollectionReviewKey(collectionId);
	const reviewIds = useZStore(state => state.reviewList[reviewListKey] || []);
	const reviews = useZStore(state =>
		reviewIds.map(id => state.reviews[id]).filter(Boolean),
	);

	// Get dataLoaded flag from store
	const dataLoaded = useZStore(
		state => state.reviewsDataLoaded[collectionId] ?? false,
	);

	// Check if data already exists in Zustand
	const dataExists = reviewIds.length > 0;
	const shouldFetch = !dataExists && !dataLoaded;

	// Fetch reviews if not present in store
	const { data, loading, error } = useFetchQuery(
		[collectionId, lang, currentCityCode],
		async () => {
			const result = await loadReviewsByCollection({
				collectionId,
				language: lang,
				secondaryCity: currentCityCode ?? undefined,
				limit: 8,
				offset: 0,
			});

			return result;
		},
		{ enabled: shouldFetch },
	);

	// Extract total from API response or use existing data
	const total = data?.result?.reviews?.total || reviews.length;

	return {
		reviews,
		total,
		loading: loading && shouldFetch,
		dataLoaded,
		error,
	};
};
