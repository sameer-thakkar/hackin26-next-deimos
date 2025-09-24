import type { TMedia, TMicroBrandInfo, TRatingsInfo } from './generics';

export type TSubCategory = {
	id: number;
	name: string;
	categoryId: number;
	rank: number;
	displayName: string;
	heading: string;
	metaTitle: string;
	metaDescription: string;
	noIndex: boolean;
	canonicalUrl?: string | null;
	urlSlugs: Record<string, string>;
	medias: TMedia[];
	ratingsInfo: TRatingsInfo;
	microBrandInfo?: TMicroBrandInfo;
};
