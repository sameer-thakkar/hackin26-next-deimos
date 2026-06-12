import type { TStateCreator } from 'Zustand/type';

import type { TAppSliceState } from './types';

export const appStoreState: TStateCreator<TAppSliceState> = () => ({
	searchPrefillQuery: null,
});
