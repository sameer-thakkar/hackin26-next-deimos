import type { TStateCreator } from 'Zustand/type';

import type { TPaginationListMetadataState } from './types';

export const paginationListMetadataStoreState: TStateCreator<
	TPaginationListMetadataState
> = () => ({
	paginationListMetadata: {
		productList: {},
		collectionList: {},
	},
});
