import type { TStateCreator } from 'Zustand/type';

import type { TCategoriesSliceState } from './types';

export const categoriesStoreState: TStateCreator<
	TCategoriesSliceState
> = () => ({
	categories: {},
});
