export module MComboUpsell {
	export interface IDescriptor {
		code: string;
		name: string;
	}

	export interface ICancellationPolicy {
		cancellable: boolean;
		cancellableUpTo: null;
	}

	export interface IListingAvailability {
		nextAvailableDate: INextAvailableDate;
	}

	export interface INextAvailableDate {
		date: string;
		remaining: number;
		availability: string;
	}

	export interface IListingPrice {
		currencyCode: string;
		originalPrice: number;
		finalPrice: number;
		minimumPayablePrice: number;
		type: 'PER_PERSON' | 'PER_GROUP';
		otherPricesExist: boolean;
		bestDiscount: number;
		cashbackValue: number;
		cashbackType: 'ABSOLUTE' | 'PERCENTAGE';
		tourId: number;
	}

	export interface IMedia {
		productImages: Array<IProductImage>;
		safetyImages: Array<IProductImage>;
		safetyVideos: Array<IProductImage>;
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
		categoryId?: number;
	}

	export interface IURLSlugs {
		EN: string;
		ES: string;
		FR: string;
		IT: string;
		DE: string;
		PT: string;
		NL: string;
		//@WARN: could be more here
	}

	export interface IPrimaryCollection {
		id: number;
		name: string;
		displayName: string;
	}

	export interface IReschedulePolicy {
		reschedulable: boolean;
		reschedulableUpTo: number;
	}

	export interface IStartPoint {
		latitude: number;
		longitude: number;
	}

	export interface ITicketValidity {
		ticketValidityType:
			| 'UNTIL_DATE'
			| 'UNTIL_DAYS_FROM_PURCHASE'
			| 'EXTENDABLE_BUT_UNKNOWN'
			| 'NOT_EXTENDABLE';
		ticketValidityUntilDate: string;
		ticketValidityUntilDaysFromPurchase: number;
	}

	export interface IComboDetails {
		comboTourGroupId: number;
		comboDiscount: number;
		productTourId: number;
	}

	export interface IAmtourGroupCard {
		id: number;
		name: string;
		primaryCollection: IPrimaryCollection | null;
		primaryCategory: IPrimaryCategory;
		primarySubCategory: IPrimaryCategory;
		listingAvailability: IListingAvailability;
		reschedulePolicy: IReschedulePolicy;
		multiVariant: boolean;
		allVariantOpenDated: boolean;
		flowType: string;
		ratingCount: number;
		startPoint: IStartPoint;
		microBrandsDescriptor: string;
		microBrandsHighlight: string;
		ticketValidity: ITicketValidity;
		minDuration: null;
		maxDuration: null;
		experienceVideo: null;
		media: IMedia;
		averageRating: number;
		allTags: Array<string>;
		tourType: 'TOUR' | 'ACTIVITY' | 'EVENT' | 'ATTRACTION' | 'TRANSFER';
		hidden: boolean;
		validity: null | string;
		exclusions: string;
		descriptors: Array<IDescriptor>;
		distance: null;
		combo: boolean;
		urlSlugs: IURLSlugs;
		cityCode: string;
		listingPrice: IListingPrice;
		callToAction: string;
		promotionLabel: null;
		shortSummary: string;
		inclusions: string;
		neighbourhood: null;
		reviewCount: number;
		imageUrl: string;
		cancellationPolicy: ICancellationPolicy;
		highlights: string;
		tourGroupUrl: string;
		language: string;
	}

	export interface IComboUpsellCardObject {
		comboDetails: IComboDetails;
		amtourGroupCard: IAmtourGroupCard;
	}

	export interface Error {
		code: string;
		fields: any[];
		localisedMessage: string | null;
		message: string;
		title: string;
	}

	export interface IError {
		error: Error;
	}

	export type TComboUpsellRecommendations = Array<IComboUpsellCardObject>;

	export interface IComboUpsellData {
		recommendations: TComboUpsellRecommendations;
		error?: IError;
	}
}
