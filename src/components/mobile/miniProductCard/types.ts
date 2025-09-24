import type { EOrientation } from '@headout/espeon/components/MiniProductCard';

import type { MediaType, TMedia } from 'ReduxTypes/generics';

type TCatObj = { displayName: string; id: number };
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

export type TProductCardDataV2 = {
	id: number;
	displayName: string;
	langauge: string;
	urlSlug: string;
	ratings: { count: number; value: number };
	descriptors: { code: string; name: string }[];
	medias: TMedia<MediaType.IMAGE>[];
	listingPrice: TListingPrice;
	primaryCollection?: TCatObj;
	primaryCategory?: TCatObj;
	primarySubCategory?: TCatObj;
	primaryCity?: { code: string; displayName: string };
	cardType?: string;
	collectionRanking?: number;
	trackUserIntent?: () => void;
};

export interface TMiniProductCardProps
	extends Omit<TProductCardDataV2, 'descriptors' | 'langauge'> {
	index: number;
	parentIdentifier?: string;
	orientation?: EOrientation;
	enableProductCardViewEvent?: boolean;
}
