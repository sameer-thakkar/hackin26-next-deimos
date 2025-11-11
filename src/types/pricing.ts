import type { customUserFieldType } from 'Models/customField';

import type { TPaymentGatewayType } from 'Constants/constants';

export type Pricing = {
	variants: Variant[];
	variantIds: number[];
	tours: Tour[];
	tourMap: { [key: string]: Tour[] };
	tourIds: number[];
	inventoryMap: {
		[date: string]: { [tourId: string]: AvailabilityElement[] };
	};
	inventoryMapByDateTime: {
		[date: string]: { [time: string]: AvailabilityElement[] };
	};
	inventoryMapByTourDate: {
		[tourId: string]: { [date: string]: AvailabilityElement[] };
	};
	sortedInventoryDates: Date[];
	sortedInventoryDatesByTour: { [tourId: string]: Date[] };
	inventoryMapByDate: { [date: string]: AvailabilityElement[] };
	availabilities: AvailabilityElement[];
	fromDate: Date;
	toDate: Date;
	currencyCode: string;
	seatingChartUpload: null;
	seatmapEmbeddedUrlV2: null;
	seatmapEmbeddedUrl: null;
	currency: Currency;
	userFields?: Record<
		string | number,
		Record<string | number, UserFieldValue>
	>;
};

export type AvailabilityElement = {
	startDate: Date | string;
	startTime: string;
	tourId: number;
	vendorId?: number;
	endTime: string;
	priceProfile: PriceProfile;
	paxAvailability: PaxAvailability[];
	paxValidation: {
		[paxType: string]:
			| {
					displayName: string;
					description: string;
					minPax: number;
					maxPax: number;
					ageFrom: number | null;
					ageTo: number | null;
			  }
			| undefined;
	};
};

export type PaxAvailability = {
	remaining: number;
	availability: 'UNLIMITED' | 'LIMITED' | any; // TODO: Add more types
	paxTypes: string[]; // ADULT | CHILD | GENERAL etc
};

export type PriceProfile = {
	priceProfileType: string; // PER_PERSON
	persons: Person[];
	groups: any[];
	people: number;
};

export type Person = {
	type: string;
	retailPrice: number;
	listingPrice: number;
	extraCharges?: number;
	isPricingInclusiveOfExtraCharges?: boolean;
	discount: number;
};

export type Currency = {
	code: string;
	currencyName: string;
	symbol: string;
	localSymbol: string;
	precision: number;
	currency: string;
};

export type Tour = {
	id: number;
	name: string;
	duration: number;
	inventoryType: string;
	minPax: number;
	maxPax: number;
	cashbackValue: number;
	cashbackType: string;
	variantId: number;
	parentProductName: string;
	variantName: string;
	primaryVariantName: null | string;
	productId: number;
	ticketDeliveryInfo: null;
	confirmedTicketInfo: null;
	variantInfo: string;
	language: string; // EN / ES / FR etc
	boosterTags: any[];
	additionalProperties: any[];
	vendorsMeetingLocation: Vendor;
	userFields?: UserFieldElement[];
};

export type UserFieldElement = {
	id: number;
	tourId: number;
	type: TypeClass;
	level: string; // todo: improve type. eg. PRIMARY_CUSTOMER
	required: boolean;
	isDeleted: null;
	lastModificationTimestamp: null;
	tourUserCustomField: TourUserCustomField;
};

export type TourUserCustomField = {
	id: number | null;
	tourUserFieldId: number | null;
	name: null | string;
	type: string | null;
	creationTimeStamp: null;
	lastModificationTimestamp: null;
	tourUserCustomFieldEnumValues: null;
};

export type TypeClass = {
	displayName: string;
	dataType: string | null;
	regex: null | string;
	minLength: number | null;
	maxLength: number | null;
	minValue: null;
	maxValue: null;
	errorMessage: null | string;
	name: string;
};

export type Vendor = {};

export type UserFieldValue = {
	defaultUserFields: customUserFieldType[];
	vendorLevelUserFields: customUserFieldType[];
};

export type Variant = {
	id: number;
	name: string;
	productId: number;
	ticketDeliveryInfo: string;
	confirmedTicketInfo: string;
	variantInfo: string;
	language: string;
	listingPrice: ListingPrice;
	tours: Tour[];
	boosterTags: any[];
	openDated: boolean;
};

export type ListingPrice = {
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
};

export type TSavedCard = {
	id: string;
	displayName: string;
	cardScheme: string;
	cardType:
		| 'CREDIT'
		| 'DEBIT'
		| 'PREPAID'
		| 'CHARGE'
		| 'DEFERRED_DEBIT'
		| 'UNKNOWN';
	lastFourDigits: number;
	expiryMonth: number;
	expiryYear: number;
	isCvvRequired: boolean;
	paymentGatewayType: TPaymentGatewayType;
	cardBin?: string;
};

export type TSavedCardsResponse = {
	paymentMethod: 'CARD';
	savedCards: TSavedCard[];
};

export type TSavedCardDetails = {
	savedCardId: string;
	tokenizedCvv: string;
	isCvvRequired: boolean;
};
