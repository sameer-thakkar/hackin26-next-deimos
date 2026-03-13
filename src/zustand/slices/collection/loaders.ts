import { fetchCollectionById } from 'Services/collections/fetchCollectionById';
import type { TCollectionSliceLoaders } from 'Zustand/slices/collection/type';
import type { TStateCreator } from 'Zustand/type';

export const collectionStoreLoaders: TStateCreator<TCollectionSliceLoaders> = (
	_,
	get,
) => ({
	loadCollection: async (
		params: Parameters<TCollectionSliceLoaders['loadCollection']>[0],
	) => {
		try {
			const { result } = await fetchCollectionById(params);
			const { collection } = result;
			const { addCollection, setCollectionDataLoaded } = get();
			addCollection(collection);
			setCollectionDataLoaded(params.collectionId, true);
		} catch (err) {
			const { setCollectionDataLoaded } = get();
			setCollectionDataLoaded(params.collectionId, true);
			throw err;
		}
	},
});
