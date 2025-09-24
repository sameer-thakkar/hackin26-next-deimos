import type { TStateCreator } from 'Zustand/type';

import type { TCityBannersSliceState } from './types';

export const cityBannerStoreState: TStateCreator<
	TCityBannersSliceState
> = () => ({
	cityBanners: {},
});
