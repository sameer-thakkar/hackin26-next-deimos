export type TCollection = {
	id: number;
	displayName: string;
	alternateDisplayName?: string;
	primaryCity?: {
		code: string;
		displayName: string;
	};
	language: string;
	medias: {
		url: string;
		type: string;
		metadata?: {
			altText?: string;
			videoDuration?: number | null;
			uploadDate?: string;
		};
	}[];
	listingPrice: {
		originalListingPrice: number;
		listingPrice: number;
		currency: string;
		tourGroupId: number;
		bestDiscount: number;
	};
	ratings: {
		count: number;
		value: number;
	};
	urlSlug: string;
	personas: {
		id: number;
		displayName: string;
		type: string;
	}[];
	content?: {
		subtext?: string;
	};
	durationInMinutes: number;
	subcategory: {
		id: number;
		displayName: string;
	};
	category: {
		id: number;
		displayName: string;
	};
	lastMonthBookingCount?: number;
};
