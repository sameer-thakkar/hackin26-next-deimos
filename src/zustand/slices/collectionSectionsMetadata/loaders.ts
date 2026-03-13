import { fetchCollectionSectionsMetadata } from 'Services/collections/fetchCollectionSectionsMetadata';
import type { TStateCreator } from 'Zustand/type';

import type { TCollectionSectionsMetadataSliceLoaders } from './types';

export const collectionSectionsMetadataStoreLoaders: TStateCreator<
	TCollectionSectionsMetadataSliceLoaders
> = (_, get) => ({
	loadCollectionSectionsMetadata: async ({
		collectionId,
		language,
		currency,
	}) => {
		const data = await fetchCollectionSectionsMetadata({
			collectionId,
			language,
			currency,
		});

		const { addCollectionSectionsMetadata } = get();
		addCollectionSectionsMetadata(collectionId, data.result.sections);

		return data.result.sections;
	},
});
