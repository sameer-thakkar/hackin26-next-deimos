import { useMemo } from 'react';
import { useZStore } from 'Zustand/ZustandProvider';

import { useAppSelector } from 'Hooks/useAppSelector';
import { useFetchQuery } from 'Hooks/useFetchQuery';
import { getCurrentCurrency, getCurrentLanguageCode } from 'Utils/stateUtils';

import { transformSectionsToTabInfo } from '../utils';

export type UseSectionsTabCarouselDataOptions = {
	collectionId: string;
};

export const useSectionsTabCarouselData = ({
	collectionId,
}: UseSectionsTabCarouselDataOptions) => {
	// Redux selectors
	const language = useAppSelector(getCurrentLanguageCode);
	const currency = useAppSelector(getCurrentCurrency);

	// Zustand selectors
	const sectionsMetadata = useZStore(
		state => state.collectionSectionsMetadata[collectionId],
	);
	const loadCollectionSectionsMetadata = useZStore(
		state => state.loadCollectionSectionsMetadata,
	);

	// Determine if fetch is needed
	const shouldFetch = !sectionsMetadata;

	// Fetch sections metadata
	const { loading } = useFetchQuery(
		[collectionId, language, currency],
		() =>
			loadCollectionSectionsMetadata({
				collectionId,
				language,
				currency,
			}),
		{ enabled: shouldFetch },
	);

	// Transform sections to carousel format
	// TOP_SHOWS should now come from API metadata, not manually added
	const carouselSections = useMemo(
		() =>
			sectionsMetadata
				? transformSectionsToTabInfo(sectionsMetadata)
				: [],
		[sectionsMetadata],
	);

	return {
		carouselSections,
		loading: loading && shouldFetch,
	};
};
