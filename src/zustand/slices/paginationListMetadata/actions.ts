import type { TStateCreator } from 'Zustand/type';

import type {
	TPaginationListMetadataActions,
	TPaginationListType,
	TPaginationMetadata,
} from './types';

export const paginationListMetadataStoreActions: TStateCreator<
	TPaginationListMetadataActions
> = set => ({
	setPaginationMetadata: (
		listType: TPaginationListType,
		key: string,
		metadata: TPaginationMetadata,
	) => {
		set(state => {
			state.paginationListMetadata[listType][key] = metadata;
		});
	},
	clearPaginationMetadata: (listType: TPaginationListType, key: string) => {
		set(state => {
			delete state.paginationListMetadata[listType][key];
		});
	},
});
