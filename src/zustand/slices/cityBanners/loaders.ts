import { fetchCityBanners } from 'Services/banners/fetchCityBanners';
import type { TStateCreator } from 'Zustand/type';

import type { BANNERS_PLATFORM } from 'Constants/constants';

import type { TCityBannersSliceLoaders } from './types';

export const cityBannerStoreLoaders: TStateCreator<TCityBannersSliceLoaders> = (
	_,
	get,
) => ({
	loadCityBanners: async (cityCode: string, platform: BANNERS_PLATFORM) => {
		const res = await fetchCityBanners(cityCode, platform);
		const { banners } = res;
		const { addCityBanner } = get();
		addCityBanner(cityCode, platform, banners);
	},
});
