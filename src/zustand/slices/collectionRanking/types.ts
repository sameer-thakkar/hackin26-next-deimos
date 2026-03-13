export type TCollectionRankingSliceState = {
	collectionRankingsByCity: {
		[cityCode: string]: string[]; // Array of collection IDs in ranked order
	};
	collectionRankingsDataLoaded: Record<string, boolean>;
};

export type TCollectionRankingSliceActions = {
	addCollectionRankingsByCity: (
		cityCode: string,
		collectionIds: string[],
	) => void;
	setCollectionRankingsDataLoaded: (
		cityCode: string,
		loaded: boolean,
	) => void;
};

export type TCollectionRankingSliceLoaders = {
	loadCollectionRankingsByCity: (cityCode: string) => Promise<void>;
};

export type TCollectionRankingSlice = TCollectionRankingSliceState &
	TCollectionRankingSliceActions &
	TCollectionRankingSliceLoaders;
