import type { TStateCreator } from 'Zustand/type';

import type { TSubCategoryList, TSubCategoryListState } from './types';

export const subCategoryListStoreState: TStateCreator<
	TSubCategoryListState
> = () => ({
	subCategoryList: {} as TSubCategoryList,
});
