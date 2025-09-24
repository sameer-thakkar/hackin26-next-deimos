import type { TStateCreator } from 'Zustand/type';

import { cityBannerStoreActions } from './actions';
import { cityBannerStoreLoaders } from './loaders';
import { cityBannerStoreState } from './state';
import type { TCityBannersSlice } from './types';

/**
 * City banners slice for Zustand store that manages city banners state and actions.
 * Stores the city banners by cityCode.
 */
export const cityBannerSlice: TStateCreator<TCityBannersSlice> = (
	set,
	get,
	store,
) => ({
	...cityBannerStoreState(set, get, store),
	...cityBannerStoreActions(set, get, store),
	...cityBannerStoreLoaders(set, get, store),
});
