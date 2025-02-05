import type { PROFILE_TYPE } from 'Constants/constants';

export module MCrossSellRecommendations {
	export interface ICrossSellRecommendations {
		tourGroupId: number;
		cities: ICity[];
		recommendations: IRecommendations;
		additionalDiscount: number;
	}

	export interface ICity {
		id: null;
		cityCode: string;
		displayName: string;
		name: string;
		imageURL: string;
		tagLine: string;
		phoneNumber: string;
		smsNumber: string;
		country: ICountry;
		discoverable: boolean;
		noIndex: boolean;
		timeZone: string;
		latitude: number;
		longitude: number;
		urlSlugs: IURLSlugs;
	}

	export interface ICountry {
		code: string;
		displayName: string;
		currency: ICurrency;
	}

	export interface ICurrency {
		code: string;
		currencyName: string;
		symbol: string;
		localSymbol: string;
		precision: number;
		currency: string;
	}

	export interface IURLSlugs {
		EN: string;
		ES: string;
		FR: string;
		IT: string;
		DE: string;
		PT: string;
		NL: string;
		PL: string;
	}

	export interface IRecommendations {
		tourGroups: ITourGroup[];
		collections: any[];
	}

	export interface ITourGroup {
		type: string;
		title: string;
		items: Array<IProduct>;
		listingType: null;
		tourGroupIds: Array<string | number>;
	}

	export interface IProduct {
		id: number;
		name: string;
		primaryCollection: IPrimaryCollection;
		primaryCategory: IPrimaryCategory;
		primarySubCategory: IPrimarySubCategory;
		listingAvailability: null;
		multiVariant: boolean;
		allVariantOpenDated: boolean;
		tourGroupUrl: string;
		ratingCount: number;
		startPoint: IStartPoint;
		microBrandsDescriptor: string;
		microBrandsHighlight: string;
		minDuration: number | null;
		maxDuration: number | null;
		experienceVideo: null;
		listingDate: Date;
		topReviews: any[];
		reviewsDetails: IReviewsDetails;
		experienceItineraryIds: any[];
		ticketValidity: ITicketValidity;
		allTags: string[];
		tourType: string;
		reschedulePolicy: IReschedulePolicy;
		descriptors: IDescriptor[];
		distance: null;
		exclusions: string;
		combo: boolean;
		urlSlugs: IURLSlugs;
		cityCode: string;
		media: IItemMedia;
		listingPrice: IListingPrice;
		callToAction: string;
		flowType: string;
		promotionLabel: null;
		shortSummary: string;
		inclusions: string;
		averageRating: number;
		neighbourhood: null;
		reviewCount: number;
		imageUrl: string;
		showRatings: boolean;
		cancellationPolicy: ICancellationPolicy;
		highlights: string;
		validity: string;
		hidden: boolean;
		language: string;
	}

	export interface ICancellationPolicy {
		cancellable: boolean;
		cancellableUpTo: number;
	}

	export interface IDescriptor {
		code: string;
		name: string;
	}

	export interface IListingPrice {
		currencyCode: string;
		originalPrice: number;
		finalPrice: number;
		minimumPayablePrice: number;
		type: string;
		otherPricesExist: boolean;
		bestDiscount: number;
		cashbackValue: number;
		cashbackType: string;
		tourId: number;
	}

	export interface IItemMedia {
		productImages: IProductImage[];
		safetyImages: any[];
		safetyVideos: any[];
	}

	export interface IProductImage {
		url: string;
		altText: string;
		description: string;
		credit: string;
	}

	export interface IPrimaryCategory {
		id: number;
		name: string;
		rank: number;
		displayName: string;
		heading: string;
		metaTitle: string;
		metaDescription: string;
		noIndex: boolean;
		canonicalUrl: null;
		urlSlugs: IURLSlugs;
		medias: any[];
		microBrandInfo: IMicroBrandInfo;
		ratingsInfo: IRatingsInfo;
	}

	export interface IMicroBrandInfo {
		descriptors: null;
		highlights: null;
		supportedLanguages: any[];
		metaTitle: null;
		metaDescription: null | string;
	}

	export interface IRatingsInfo {
		ratingsCount: number;
		averageRating: number;
		showRatings: boolean;
	}

	export interface IPrimaryCollection {
		id: number;
		name: string;
		displayName: string;
	}

	export interface IPrimarySubCategory {
		id: number;
		name: string;
		categoryId: number;
		rank: number;
		displayName: string;
		heading: string;
		metaTitle: string;
		metaDescription: string;
		noIndex: boolean;
		canonicalUrl: null;
		urlSlugs: IURLSlugs;
		medias: IMediaElement[];
		ratingsInfo: IRatingsInfo;
		microBrandInfo: IMicroBrandInfo;
	}

	export interface IMediaElement {
		url: string;
		type: string;
		metadata: IMetadata;
		info: IInfo;
	}

	export interface IInfo {
		sourceType: string;
		sourceUrl: string;
		credit: string;
		filename: string;
		fileSize: number;
	}

	export interface IMetadata {
		altText: string;
		height: number;
		width: number;
		videoDuration: null;
		uploadDate: Date;
		filename: string;
		fileSize: number;
	}

	export interface IReschedulePolicy {
		reschedulable: boolean;
		reschedulableUpTo: number;
	}

	export interface IReviewsDetails {
		reviewsCount: number;
		ratingsCount: number;
		averageRating: number;
		ratingsSplit: { [key: string]: number };
		showRatings: boolean;
		reviewCountries: null;
	}

	export interface IStartPoint {
		latitude: number;
		longitude: number;
	}

	export interface ITicketValidity {
		ticketValidityType: string;
		ticketValidityUntilDate: null;
		ticketValidityUntilDaysFromPurchase: null;
	}
}

export module MCartStore {
	export type TUserFieldName_Type = 'NAME' | 'CUSTOM' | 'EMAIL' | 'PHONE';
	export interface IUserField {
		id: number;
		required: boolean;
		tourId: number;
		vendorId: number;
		value: number | string;
		level: 'PRIMARY_CUSTOMER';
		name: TUserFieldName_Type;
		userFieldOptions: null;
		dataType: 'STRING';
		displayName: string;
		description: string;
		type: TUserFieldName_Type;
		fieldID: number;
		edited: false;
	}
	export type TSelectionMapKey = string;
	export type TSelectionMap = Record<TSelectionMapKey, number>;

	export interface ICartGlobalState {
		isCartRecommendationsFetching: boolean;
		cartRecommendations: MCrossSellRecommendations.ICrossSellRecommendations | null;
		cartSelections: Record<number | string, ISingularCartSelection>;
		cartSelectionsOrderTourGroupIds: Array<string | number>;
	}

	export interface ISingularCartSelection {
		groupSize?: number;
		id: string | null;
		instantCheckout?: boolean;
		isDefaultDate?: boolean;
		isDefaultTime?: boolean;
		isDefaultTour?: boolean;
		isDefaultTourId?: boolean;
		isDefaultVariant?: boolean;
		language?: string;
		selectedDate: string | null;
		selectedTime: string | null;
		selectedTourId: number | null;
		selectedVariantId: number | null;
		selectionMap: TSelectionMap | null;
		userFields?: Array<IUserField>;
	}
}

export interface ISetCartRecommendationsPayload {
	cartRecommendations: MCrossSellRecommendations.ICrossSellRecommendations;
}

export interface IInitializeCartSelectionStoreItemPayload {
	id: string;
}

export interface ISetCartSelectionItemPayload
	extends MCartStore.ISingularCartSelection {}

export interface ISetCartSelectionItemDatePayload {
	id: string;
	date: string;
	defaultSelection?: boolean;
}

export interface ISetCartSelectionItemTimePayload {
	id: string;
	time: string;
	defaultSelection?: boolean;
}

export interface ISetCartSelectionItemVariantPayload {
	id: string;
	variantId: number;
	defaultSelection?: boolean;
}

export interface ISetCartSelectionItemTourIdPayload {
	id: string;
	tourId: number;
	defaultSelection?: boolean;
}

export interface ISetCartFeatureFlags {
	id: string | number;
	crossSellEnabled: boolean;
	addOnEnabled: boolean;
}

export interface ISelectionMap {
	[key: string]: number;
}

export interface IPeople {
	groupSize: MCartStore.ISingularCartSelection['groupSize'];
	selectionMap: ISelectionMap;
}

export interface ISetCartSelectionItemPeoplePayload {
	id: string;
	defaultSelection?: boolean;
	selectionMap: MCartStore.TSelectionMap;
	groupSize: MCartStore.ISingularCartSelection['groupSize'];
	pricing: any;
}

export interface IVariant {
	id: number;
	name: string;
	productId: number;
	ticketDeliveryInfo: string;
	confirmedTicketInfo: string;
	variantInfo: string;
	language: string;
	listingPrice: IListingPrice;
	tours: ITour[];
	boosterTags: any[];
	openDated: boolean;
}

export interface IListingPrice {
	currencyCode: string;
	originalPrice: number;
	finalPrice: number;
	minimumPayablePrice: number;
	type: string;
	otherPricesExist: boolean;
	bestDiscount: number;
	cashbackValue: number;
	cashbackType: string;
	groupSize: null;
	extraCharges: number;
	isPricingInclusiveOfExtraCharges: boolean;
}

export interface ITour {
	id: number;
	name: string;
	duration: number;
	inventoryType: string;
	minPax: number;
	maxPax: number;
	cashbackValue: number;
	cashbackType: string;
	userFields: any[];
	variantId: number;
	parentProductName: string;
	variantName: string;
	primaryVariantName: null;
	productId: number;
	ticketDeliveryInfo: null;
	confirmedTicketInfo: null;
	variantInfo: string;
	language: string;
	boosterTags: any[];
	additionalProperties: any[];
	vendorsMeetingLocation: { [key: string]: VendorsMeetingLocation };
}

export interface VendorsMeetingLocation {
	latitude: number;
	longitude: number;
}

export interface IPersons {
	type: string;
	retailPrice: number;
	listingPrice: number;
	extraCharges: number;
	isPricingInclusiveOfExtraCharges: boolean;
	discount: number;
}

export interface IPriceProfile {
	priceProfileType: (typeof PROFILE_TYPE)[keyof typeof PROFILE_TYPE];
	persons: Array<IPersons>;
	groups: Array<any>;
	people: number;
}

export type TPaxValidation = {
	[key in 'ADULT' | 'CHILD' | 'GENERAL']: {
		displayName: string;
		description: string | null;
		minPax: number | null;
		maxPax: number | null;
		ageFrom: number | null;
		ageTo: number | null;
	};
};

export interface IProductCardBase {
	selectedCardTourGroupId: number | null;
	currentCardPosition: number;
	isLastCard: boolean;
	tourGroupId: number;
	name: string;
	ratingCount: number;
	reviewsDetails: MCrossSellRecommendations.IReviewsDetails;
	imageUrl: string;
	listingPrice: MCrossSellRecommendations.IListingPrice;
	isCardSelected: boolean;
	productRank: number;
	cityDisplayName: MCrossSellRecommendations.ICity['displayName'];
	primaryCategory: MCrossSellRecommendations.IPrimaryCategory;
	subCategory: MCrossSellRecommendations.IPrimarySubCategory;
}

export type TSwipeSheetPropsAndContent = {
	key: string;
	headerStyles: object;
	heading: string;
	onClose: () => void;
	content: React.ReactNode;
} | null;

export interface ICartUpsertBookingItem {
	tourGroupId: string;
	variantId: number;
	tourIds: number[];
	tourInformation: {
		[key: string]: {
			inventoryDate: string;
			inventoryTime: string;
			paxInformation: Record<string, number> | number | null;
			priceProfileType: string;
		};
	};
}

export interface ICartSelectionItemDetails
	extends MCartStore.ISingularCartSelection {
	priceProfile: IPriceProfile | null;
}

export interface ICartUpsertRequestObject {
	items: Array<ICartUpsertBookingItem>;
	language: string;
	currency: string;
	populateBreakup?: boolean;
}

interface IUpdateCartBase {
	onSuccess?: () => void;
	onError?: () => void;
}

interface IUpdateCartAdd extends IUpdateCartBase {
	action: 'add';
	cartSelectionDetails?: ICartSelectionItemDetails;
}

interface IUpdateCartDelete extends IUpdateCartBase {
	action: 'delete';
	tgid: string | number;
}

export type TUpdateCartRequestVariables = IUpdateCartAdd | IUpdateCartDelete;
