export type TCollectionType = 'POI' | 'DAY_TRIP' | 'GENERIC';

export type TCollectionMediaType = 'IMAGE' | 'VIDEO';

export type TCollectionMedia = {
	url: string;
	type: TCollectionMediaType;
	metadata?: {
		altText?: string;
		videoDuration?: number | null;
		uploadDate?: string;
	};
};

export type TCollectionListingPrice = {
	originalListingPrice: number;
	listingPrice: number;
	currency: string;
	tourGroupId: number;
	bestDiscount: number;
};

export type TCollectionRatings = {
	count: number;
	value: number;
};

export type TCollectionContent = {
	title?: string;
	heading?: string;
	subtext?: string;
	longFormDescription?: string;
};

export type TCollectionSeoInfo = {
	canonicalUrl?: string | null;
	noIndex: boolean;
	urlSlugs: {
		slug: string;
		language: string;
	}[];
	metaDescription?: string;
};

export type TCollection = {
	id: number;
	type: TCollectionType;
	displayName: string;
	alternateDisplayName?: string;
	primaryCity?: {
		code: string;
		displayName: string;
	};
	language: string;
	medias: TCollectionMedia[];
	listingPrice: TCollectionListingPrice;
	ratings: TCollectionRatings;
	urlSlug: string;
	personas: {
		id: number;
		displayName: string;
		type: string;
	}[];
	content?: TCollectionContent;
	seoInfo?: TCollectionSeoInfo;
	primaryParentId?: number;
	parentIds?: number[];
	childrenIds?: number[];
	supportedLanguages?: string[];
	microbrandInfo?: {
		metaTitle?: string | null;
		metaDescription?: string;
	};
	secondaryCities?: string[];
	poi?: any | null;
	pageTitle?: string;
	durationInMinutes?: number;
	subcategory?: {
		id: number;
		displayName: string;
	};
	category?: {
		id: number;
		displayName: string;
	};
	lastMonthBookingCount?: number;
	showProductCardsRatingsLabel?: boolean;
	apiError?: {
		statusCode: number;
	};
};
