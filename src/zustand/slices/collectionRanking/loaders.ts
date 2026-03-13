import { fetchCollectionsRankingByCity } from 'Services/collections/fetchCollectionsRankingByCity';
import type { TCollectionRankingSliceLoaders } from 'Zustand/slices/collectionRanking/types';
import type { TStateCreator } from 'Zustand/type';

export const collectionRankingStoreLoaders: TStateCreator<
	TCollectionRankingSliceLoaders
> = (_, get) => ({
	loadCollectionRankingsByCity: async (cityCode: string) => {
		try {
			const { result } = await fetchCollectionsRankingByCity({
				cityCode,
			});
			const { collectionIds } = result;
			const {
				addCollectionRankingsByCity,
				setCollectionRankingsDataLoaded,
			} = get();
			addCollectionRankingsByCity(cityCode, collectionIds);
			setCollectionRankingsDataLoaded(cityCode, true);
		} catch (err) {
			const { setCollectionRankingsDataLoaded } = get();
			setCollectionRankingsDataLoaded(cityCode, true);
			throw err;
		}
	},
});
