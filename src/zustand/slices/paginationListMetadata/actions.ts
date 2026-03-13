import type { TStateCreator } from 'Zustand/type';

import type {
	TPaginationListMetadataActions,
	TPaginationMetadata,
} from './types';

export const paginationListMetadataStoreActions: TStateCreator<
	TPaginationListMetadataActions
> = set => ({
	setPaginationMetadata: (
		listType: 'productList',
		key: string,
		metadata: TPaginationMetadata,
	) => {
		set(state => {
			state.paginationListMetadata[listType][key] = metadata;
		});
	},
	clearPaginationMetadata: (listType: 'productList', key: string) => {
		set(state => {
			delete state.paginationListMetadata[listType][key];
		});
	},
});
