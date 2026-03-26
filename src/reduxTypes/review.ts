import type { TPaginationParams } from 'ReduxTypes/generics';

export type TReviewMedia = {
	url: string;
	fileType: string;
	fileSize: number;
	width: number;
	height: number;
	fileName: string;
};

export type TTourGroupInfo = {
	id: string | number;
	url: string;
	name: string;
	urlText: string;
};

export type TPersonaLabel = {
	reviewPersonaLabel: 'COUPLE' | 'GROUP' | 'SOLO' | 'FAMILY' | string | null;
	localisedLabel: string | null;
};

export type TReview = {
	id: number;
	tourId?: number;
	bookingId?: number;
	customerUserId?: number;
	title?: string | null;
	source?: string;
	nonCustomerName: string;
	nonCustomerCountryCode?: string | null;
	nonCustomerCountryName?: string | null;
	reviewerImgUrl?: string | null;
	rating: number;
	content: string;
	reviewTime: number;
	reviewMedias?: TReviewMedia[];
	translatedContent?: string | null;
	useTranslatedContent: boolean;
	sourceLanguage?: string | null;
	currentLanguage?: string;
	tourGroup?: TTourGroupInfo;
	personaLabel?: TPersonaLabel | null;
};

type TReducedReviewWithMedia = {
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

export interface TReviewMediasResponse {
	items: Array<{
		id: number;
		nonCustomerName: string;
		reviewerImgUrl?: string;
		rating: number;
		content: string;
		reviewTime: number;
		reviewMedias: Array<{
			url: string;
			fileType: string;
			fileSize: number;
			width: any;
			height: any;
			fileName: string;
		}>;
		translatedContent?: string;
		useTranslatedContent: boolean;
		nonCustomerCountryCode: any;
		sourceLanguage: string;
		nonCustomerCountryName: any;
		source: 'CUSTOMER' | 'TOURLANDISH' | 'PARTNER';
		personaLabel?: TPersonaLabel | null;
	}>;
	nextUrl: string;
	prevUrl: string;
	total: number;
	nextOffset: number;
	prevOffset: number;
}

export type TResponse = TPaginationParams<TReview>;

export type TReviewAPIResponse = {
	result: {
		reviews: {
			items: TReview[];
			total: number;
		};
	};
};

export type TReviewThunkBaseParam = {
	filterType?: string;
	lang?: string;
	limit?: number;
	offset?: number;
	secondaryCity?: string;
};

export type TReviewActionBaseParam = TReviewThunkBaseParam & {
	reviews?: TResponse;
};

export type TReviewActionBaseParamV2 = TReviewThunkBaseParam & {
	reviewsData?: TReviewAPIResponse;
};

// TGID

export type TtgId = {
	tgId: string;
};

export type TReviewThunkTGIDParam = TReviewThunkBaseParam & TtgId;
export type TReviewActionTGIDParam = TReviewActionBaseParam & TtgId;

// COLLECTION

export type TCollection = { collectionId: string | number };

export type TReviewThunkCollectionParam = Omit<
	TReviewThunkBaseParam,
	'filterType'
> &
	TCollection;

export type TReviewActionCollectionParam = TReviewActionBaseParamV2 &
	TCollection;

// CITY

export type TCity = { city: string };

export type TReviewThunkCityParam = Omit<TReviewThunkBaseParam, 'filterType'> &
	TCity;

export type TReviewActionCityParam = TReviewActionBaseParamV2 & TCity;

// PERSONA

export type TPersona = { personaAffinityId: number };

export type TReviewThunkPersonaParam = Omit<
	TReviewThunkBaseParam,
	'filterType'
> &
	TPersona &
	TCity;

export type TReviewActionPersonaParam = TReviewActionBaseParamV2 &
	TPersona &
	TCity;

// City Category
export type TCategory = { categoryId: number };

export type TReviewCityCategoryParam = Omit<
	TReviewActionBaseParamV2,
	'filterType' | 'secondaryCity'
> &
	TCity &
	TCategory;

// City Sub Category

export type TSubCategory = { subCategoryId: number };

export type TReviewCitySubCategoryParam = Omit<
	TReviewActionBaseParamV2,
	'filterType' | 'secondaryCity'
> &
	TCity &
	TSubCategory;

export type TReviewStateReviews = Pick<TResponse, 'nextOffset' | 'total'> & {
	reviews: TResponse['items'];
};

type TPinnedReviewDisplayConfig = {
	exposeLoadMore: boolean;
	exposePinnedReviews: boolean;
};

export type TPinnedReviewActionTGIDParam = TReviewThunkBaseParam &
	TtgId & {
		result: {
			items: TReview[];
			displayConfig: TPinnedReviewDisplayConfig;
		};
	};

export type TReviewState = {
	byTgIdAndFilter: Record<string, TReviewStateReviews>;
	byCollectionId: Record<string, TReviewStateReviews>;
	byCity: Record<string, TReviewStateReviews>;
	byPersonaAndCity: Record<string, TReviewStateReviews>;
	byCityAndCategory: Record<string, TReviewStateReviews>;
	byCityAndSubCategory: Record<string, TReviewStateReviews>;
	pinnedReviewsConfig: Record<string, TPinnedReviewDisplayConfig>;
	status: {
		isFetching: {
			byTgIdAndFilter: Record<string, boolean>;
			byCollectionId: Record<string, boolean>;
			byCity: Record<string, boolean>;
			byPersonaAndCity: Record<string, boolean>;
			byCityAndCategory: Record<string, boolean>;
			byCityAndSubCategory: Record<string, boolean>;
		};
	};
};

export type TIsFetching = {
	isFetching: boolean;
};
