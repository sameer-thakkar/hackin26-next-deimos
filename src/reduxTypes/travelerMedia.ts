export type TReducedReviewWithMedia = {
	nonCustomerName: string;
	reviewerImgUrl: string | null;
	rating?: number;
	content?: string;
	reviewTime: number;
	reviewMedias: TReviewMedia[];
	translatedContent: string | null;
	useTranslatedContent: boolean;
};

export type TReviewMedia = {
	url: string;
	fileType: string;
	fileSize: number;
	width: number;
	height: number;
	fileName: string;
};

export type TResponse = {
	items: TReducedReviewWithMedia[];
	nextUrl?: string;
	prevUrl?: string;
	total: number;
	nextOffset?: number;
	prevOffset?: number;
};
