import type { TSectionMetadata } from 'Services/collections/fetchCollectionSectionsMetadata';

export type TCollectionSectionsMetadataSliceState = {
	collectionSectionsMetadata: {
		[collectionId: string]: TSectionMetadata[];
	};
};

export type TCollectionSectionsMetadataSliceActions = {
	addCollectionSectionsMetadata: (
		collectionId: string,
		sections: TSectionMetadata[],
	) => void;
};

export type TCollectionSectionsMetadataSliceLoaders = {
	loadCollectionSectionsMetadata: (params: {
		collectionId: string;
		language?: string;
		currency?: string;
	}) => Promise<TSectionMetadata[]>;
};

export type TCollectionSectionsMetadataSlice =
	TCollectionSectionsMetadataSliceState &
		TCollectionSectionsMetadataSliceActions &
		TCollectionSectionsMetadataSliceLoaders;
