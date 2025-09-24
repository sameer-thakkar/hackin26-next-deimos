import type { TMedia, TMicroBrandInfo, TRatingsInfo } from './generics';

export type TCategory = {
	id: number;
	name: string;
	rank: number;
	displayName: string;
	heading: string;
	metaTitle: string;
	metaDescription: string;
	noIndex: boolean;
	canonicalUrl: string | null;
	urlSlugs: Record<string, string>;
	microBrandInfo: TMicroBrandInfo;
	medias: TMedia[];
	ratingsInfo: TRatingsInfo;
	subCategories: string[];
};
