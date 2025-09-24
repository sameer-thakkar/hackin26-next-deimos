import type { TStateCreator } from 'Zustand/type';

import type { BANNERS_PLATFORM } from 'Constants/constants';

import type { TBannerData, TCityBannersSliceActions } from './types';

export const cityBannerStoreActions: TStateCreator<
	TCityBannersSliceActions
> = set => ({
	addCityBanner: (
		cityCode: string,
		platform: BANNERS_PLATFORM,
		bannersList: TBannerData[],
	) =>
		set(state => {
			if (!state.cityBanners[cityCode]) {
				state.cityBanners[cityCode] = {};
			}
			if (!state.cityBanners[cityCode][platform]) {
				state.cityBanners[cityCode][platform] = {
					bannersList: [] as TBannerData[],
				};
			}
			state.cityBanners[cityCode][platform]!.bannersList = bannersList;
			return state;
		}),
});
