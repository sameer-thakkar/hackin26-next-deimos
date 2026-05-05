import type guideProfilesData from 'public/guideProfilesHardcodedData.json';

export type TGuideBanner = {
	productId: string;
	variantRanking?: number;
};

export type TGuideProfilesTgidData = {
	variantIds: string[];
	productCardGuideAvatarUrl: string;
	guideIds: string[];
	reviewIds: string[];
};

export type TGuideProfileReview =
	(typeof guideProfilesData.reviews)[keyof typeof guideProfilesData.reviews];
