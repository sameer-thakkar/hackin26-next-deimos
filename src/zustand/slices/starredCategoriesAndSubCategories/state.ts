import type { TStateCreator } from 'Zustand/type';

import type { TStarredCategoriesAndSubCategoriesSliceState } from './types';

export const starredCategoriesAndSubCategoriesStoreState: TStateCreator<
	TStarredCategoriesAndSubCategoriesSliceState
> = () => ({
	starredCategoriesAndSubCategories: [],
});
