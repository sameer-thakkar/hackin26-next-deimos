import type {
	BANNERS_PLATFORM,
	LANDING_PAGE_BANNER_TYPES,
} from 'Constants/constants';

export type TCityBannersSliceState = {
	cityBanners: {
		[cityCode: string]: {
			[platform in (typeof BANNERS_PLATFORM)[keyof typeof BANNERS_PLATFORM]]?: {
				bannersList: TBannerData[];
			};
		};
	};
};

export type TCityBannersSliceLoaders = {
	loadCityBanners: (
		cityCode: string,
		platform: BANNERS_PLATFORM,
	) => Promise<void>;
};

export type TCityBannersSliceActions = {
	addCityBanner: (
		cityCode: string,
		platform: BANNERS_PLATFORM,
		bannersList: TBannerData[],
	) => void;
};

export type TCityBannersSlice = TCityBannersSliceState &
	TCityBannersSliceActions &
	TCityBannersSliceLoaders;

export type TBannerData = {
	url: string;
	type: LANDING_PAGE_BANNER_TYPES;
	metadata: {
		duration: number | null;
		height: number | null;
		width: number | null;
		altText: string | null;
	};
	info: {
		title: string | null;
		videoFallbackUrl: string | null;
		imageRedirectUrl: string | null;
	};
};
