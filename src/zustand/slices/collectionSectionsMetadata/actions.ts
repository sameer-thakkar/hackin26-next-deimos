import type { TSectionMetadata } from 'Services/collections/fetchCollectionSectionsMetadata';
import type { TStateCreator } from 'Zustand/type';

import type { TCollectionSectionsMetadataSliceActions } from './types';

export const collectionSectionsMetadataStoreActions: TStateCreator<
	TCollectionSectionsMetadataSliceActions
> = set => ({
	addCollectionSectionsMetadata: (
		collectionId: string,
		sections: TSectionMetadata[],
	) =>
		set(state => {
			state.collectionSectionsMetadata[collectionId] = sections;
		}),
});
