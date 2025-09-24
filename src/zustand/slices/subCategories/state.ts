import type { TStateCreator } from 'Zustand/type';

import type { TSubCategorySliceState } from './types';

export const subCategoryStoreState: TStateCreator<
	TSubCategorySliceState
> = () => ({
	subCategories: {},
});
