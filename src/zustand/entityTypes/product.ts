import type { MediaType, TMedia } from 'Zustand/entityTypes/generics';

export type TProduct = {
	id: number;
	displayName: string;
	language: string;
	urlSlug: string;
	ratings: {
		count: number;
		value: number;
	};
	descriptors?: {
		code?: string;
		name?: string;
		displayName?: string;
		iconUrl?: string;
		description?: string | null;
		type?: string;
	}[];
	medias: TMedia<MediaType.IMAGE | MediaType.VIDEO | MediaType.PDF>[];
	listingPrice: TListingPrice;
	primaryCollection?: TCatObj;
	primaryCategory?: TCatObj;
	primarySubCategory?: TCatObj;
	primaryCity?: {
		code: string;
		displayName: string;
	};
	personas?: {
		id: number;
		displayName: string;
		type: string;
	}[];
	itineraries?: any[];
	content?: {
		highlights?: string;
	};
	flowType?: string;
	schedule?: any;
};

export type TListingPrice = {
	bestDiscount: number;
	cashbackType: string;
	cashbackValue: number;
	currencyCode: string;
	finalPrice: number;
	minimumPayablePrice: number;
	originalPrice: number;
	otherPricesExist: boolean;
	tourId: number;
	type: string;
};

type TCatObj = { displayName: string; id: number };
