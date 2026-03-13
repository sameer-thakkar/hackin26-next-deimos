import type { TStateCreator } from 'Zustand/type';

import type { TCategoryList, TCategoryListState } from './types';

export const categoryListStoreState: TStateCreator<
	TCategoryListState
> = () => ({
	categoryList: {} as TCategoryList,
	categoryListDataLoaded: {},
});
