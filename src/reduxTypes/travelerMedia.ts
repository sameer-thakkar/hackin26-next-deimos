import type { TReviewMedia } from 'ReduxTypes/review';

export type TReducedReviewWithMedia = {
	id?: number;
	nonCustomerName: string;
	reviewerImgUrl?: string | null;
	rating?: number;
	content?: string;
	reviewTime: number;
	reviewMedias: TReviewMedia[];
	translatedContent?: string | null;
	useTranslatedContent: boolean;
	nonCustomerCountryCode?: string | null;
	nonCustomerCountryName?: string | null;
};

export type TResponse = {
	items: TReducedReviewWithMedia[];
	nextUrl?: string;
	prevUrl?: string;
	total: number;
	nextOffset?: number;
	prevOffset?: number;
};
