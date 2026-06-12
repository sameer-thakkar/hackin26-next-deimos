export type TPaginationMetadata = {
	total: number;
	nextUrl: string | null;
	nextOffset: number | null;
};

export type TPaginationListType = 'productList' | 'collectionList';

export type TPaginationListMetadataState = {
	paginationListMetadata: {
		[K in TPaginationListType]: {
			[key: string]: TPaginationMetadata;
		};
	};
};

export type TPaginationListMetadataActions = {
	setPaginationMetadata: (
		listType: TPaginationListType,
		key: string,
		metadata: TPaginationMetadata,
	) => void;
	clearPaginationMetadata: (
		listType: TPaginationListType,
		key: string,
	) => void;
};

export type TPaginationListMetadataSlice = TPaginationListMetadataState &
	TPaginationListMetadataActions;
