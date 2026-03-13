import type { TStateCreator } from 'Zustand/type';

import { collectionSectionsMetadataStoreActions } from './actions';
import { collectionSectionsMetadataStoreLoaders } from './loaders';
import { collectionSectionsMetadataStoreState } from './state';
import type { TCollectionSectionsMetadataSlice } from './types';

/**
 * Collection sections metadata slice for Zustand store.
 * Stores sections metadata by collection ID.
 */
export const collectionSectionsMetadataSlice: TStateCreator<
	TCollectionSectionsMetadataSlice
> = (set, get, store) => ({
	...collectionSectionsMetadataStoreState(set, get, store),
	...collectionSectionsMetadataStoreActions(set, get, store),
	...collectionSectionsMetadataStoreLoaders(set, get, store),
});
