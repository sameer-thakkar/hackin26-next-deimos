import type { LANDING_PAGE_BANNER_TYPES } from 'Constants/constants';

export type BannerData = {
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

export type BannersData = Array<BannerData>;
