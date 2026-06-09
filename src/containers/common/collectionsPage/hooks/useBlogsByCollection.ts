import type { TBlog } from 'Zustand/entityTypes/blog';
import { generateCollectionBlogKey } from 'Zustand/slices/blogs/utils';
import { useZStore } from 'Zustand/ZustandProvider';

import { COLLECTIONS_PAGE_BLOGS_LIMIT } from 'Containers/common/collectionsPage/constants';

import { useAppSelector } from 'Hooks/useAppSelector';
import { useFetchQuery } from 'Hooks/useFetchQuery';
import { getCurrentLanguageCode } from 'Utils/stateUtils';

type TUseBlogsByCollectionReturn = {
	blogs: TBlog[];
	loading: boolean;
	dataLoaded: boolean;
	error: Error | null;
};

/**
 * Custom hook to fetch and manage collection blogs using Zustand
 *
 * @param collectionId - The ID of the collection to fetch blogs for
 * @returns Object containing blogs array and loading state
 */
export const useBlogsByCollection = (
	collectionId: string,
	options?: { enabled?: boolean },
): TUseBlogsByCollectionReturn => {
	const lang = useAppSelector(getCurrentLanguageCode);

	// Get Zustand loader function
	const loadBlogsByCollection = useZStore(
		state => state.loadBlogsByCollection,
	);

	// Get blogs data from Zustand store - directly from keyed array
	const blogListKey = generateCollectionBlogKey(collectionId);
	const blogs = useZStore(state => state.blogs[blogListKey] || []);

	// Get dataLoaded flag from store
	const dataLoaded = useZStore(
		state => state.blogsDataLoaded[collectionId] ?? false,
	);

	const enabled = (options?.enabled ?? true) && !dataLoaded;

	// Fetch blogs for collection
	const { loading, error } = useFetchQuery(
		[collectionId, lang],
		async () => {
			const result = await loadBlogsByCollection({
				collectionId,
				language: lang,
				limit: COLLECTIONS_PAGE_BLOGS_LIMIT,
			});
			return result;
		},
		{ enabled },
	);

	return {
		blogs,
		loading,
		dataLoaded,
		error,
	};
};
