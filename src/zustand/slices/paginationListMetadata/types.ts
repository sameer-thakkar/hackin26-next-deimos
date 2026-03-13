export type TPaginationMetadata = {
	total: number;
	nextUrl: string | null;
	nextOffset: number | null;
};

export type TPaginationListMetadataState = {
	paginationListMetadata: {
		productList: {
			[key: string]: TPaginationMetadata;
		};
	};
};

export type TPaginationListMetadataActions = {
	setPaginationMetadata: (
		listType: 'productList',
		key: string,
		metadata: TPaginationMetadata,
	) => void;
	clearPaginationMetadata: (listType: 'productList', key: string) => void;
};

export type TPaginationListMetadataSlice = TPaginationListMetadataState &
	TPaginationListMetadataActions;
