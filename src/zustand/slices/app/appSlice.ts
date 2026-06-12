import type { TStateCreator } from 'Zustand/type';

import { appStoreActions } from './actions';
import { appStoreState } from './state';
import type { TAppSlice } from './types';

export const appSlice: TStateCreator<TAppSlice> = (set, get, store) => ({
	...appStoreState(set, get, store),
	...appStoreActions(set, get, store),
});

export type { TAppSlice };
