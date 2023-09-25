export enum MediaType {
	IMAGE = 'IMAGE',
	VIDEO = 'VIDEO',
	PDF = 'PDF',
}

export enum MediaSourceType {
	PARTNER = 'PARTNER',
	SOURCED = 'SOURCED',
	IN_HOUSE = 'IN_HOUSE',
	HEADOUT_GUEST = 'HEADOUT_GUEST',
}

export type TMedia<T = null> = {
	url: string;
	type: T extends null ? MediaType : T;
	metadata?: {
		altText?: string;
		height?: number;
		width?: number;
		videoDuration?: number | null;
		uploadDate: string;
		filename?: string | null;
		fileSize?: number;
	};
	info?: {
		sourceType: MediaSourceType;
		sourceUrl?: string | null;
		credit?: string | null;
		filename?: string | null;
		fileSize?: number | null;
		title?: string | null;
		videoFallbackUrl?: string | null;
		imageRedirectUrl?: string | null;
	};
};

export type TPaginationParams<T = any> = {
	items: Array<T>;
	nextUrl?: string | null;
	prevUrl?: string | null;
	total: number;
	nextOffset?: number | null;
	prevOffset?: number | null;
};
