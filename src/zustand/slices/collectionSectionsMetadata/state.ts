import type { TStateCreator } from 'Zustand/type';

import type { TCollectionSectionsMetadataSliceState } from './types';

export const collectionSectionsMetadataStoreState: TStateCreator<
	TCollectionSectionsMetadataSliceState
> = () => ({
	collectionSectionsMetadata: {},
});
