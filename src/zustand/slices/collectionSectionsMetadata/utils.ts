import type { TStoreState } from 'Zustand/type';

export const getSectionsMetadataByCollectionId = (
	state: TStoreState,
	collectionId: string,
) => {
	return state.collectionSectionsMetadata[collectionId];
};

/**
 * Get a specific section metadata by collection ID and section name
 */
export const getSectionMetadataByName = (
	state: TStoreState,
	collectionId: string,
	sectionName: string,
) => {
	const sections = getSectionsMetadataByCollectionId(state, collectionId);
	return sections?.find(section => section.name === sectionName);
};
