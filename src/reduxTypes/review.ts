import { TPaginationParams } from 'ReduxTypes/generics';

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
};

export type TResponse = TPaginationParams<TReview>;

export type TReviewThunkBaseParam = {
	filterType?: string;
	lang?: string;
	limit?: number;
	offset?: number;
	sortOrder?: string;
	secondaryCity?: string;
};

export type TReviewActionBaseParam = TReviewThunkBaseParam & {
	reviews?: TResponse;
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

export type TReviewActionCollectionParam = TReviewActionBaseParam & TCollection;

// CITY

export type TCity = { city: string };

export type TReviewThunkCityParam = Omit<TReviewThunkBaseParam, 'filterType'> &
	TCity;

export type TReviewActionCityParam = TReviewActionBaseParam & TCity;

// PERSONA

export type TPersona = { personaAffinityId: number };

export type TReviewThunkPersonaParam = Omit<
	TReviewThunkBaseParam,
	'filterType'
> &
	TPersona &
	TCity;

export type TReviewActionPersonaParam = TReviewActionBaseParam &
	TPersona &
	TCity;

export type TReviewStateReviews = Pick<TResponse, 'nextOffset' | 'total'> & {
	reviews: TResponse['items'];
};

export type TReviewState = {
	byTgIdAndFilter: Record<string, TReviewStateReviews>;
	byCollectionIdAndSortOrder: Record<string, TReviewStateReviews>;
	byCityAndSortOrder: Record<string, TReviewStateReviews>;
	byPersonaAndCityAndSortOrder: Record<string, TReviewStateReviews>;
	status: {
		isFetching: {
			byTgIdAndFilter: Record<string, boolean>;
			byCollectionIdAndSortOrder: Record<string, boolean>;
			byCityAndSortOrder: Record<string, boolean>;
			byPersonaAndCityAndSortOrder: Record<string, boolean>;
		};
	};
};

export type TIsFetching = {
	isFetching: boolean;
};
