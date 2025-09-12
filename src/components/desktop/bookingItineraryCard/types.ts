import type { CurrencyDecisionSource } from 'src/types/booking';
import type { Currency } from 'src/types/breakup';

export type BannerVariant = 'textual' | 'image';
export type SummaryVariant = 'default' | 'onlyPrice';

export interface SelectedInventory {
	startDate: string;
	startTime: string;
	tourId: number;
	vendorId: number;
	endTime: string;
	boosters: any;
	priceProfile: PriceProfile;
	paxAvailability: PaxAvailability[];
	paxValidation: PaxValidation;
	hasOtherPrices?: boolean;
}

export interface PriceProfile {
	priceProfileType: string;
	persons: Person[];
	groups: any[];
	people: number;
}

export interface Person {
	type: string;
	retailPrice: number;
	listingPrice: number;
	extraCharges: number;
	isPricingInclusiveOfExtraCharges: boolean;
	discount: number;
}

export interface PaxAvailability {
	remaining: number;
	availability: string;
	paxTypes: string[];
}

export interface PaxValidation {
	ADULT: Adult;
	CHILD: Child;
}

export interface Adult {
	displayName: string;
	description: string;
	minPax: number;
	maxPax: number;
	ageFrom: number;
	ageTo: any;
}

export interface Child {
	displayName: string;
	description: string;
	minPax: number;
	maxPax: number;
	ageFrom: number;
	ageTo: number;
}

export interface ProductListingPrice {
	currencyCode: string;
	originalPrice: number;
	finalPrice: number;
	minimumPayablePrice: number;
	type: string;
	otherPricesExist: boolean;
	bestDiscount: number;
	cashbackValue: number;
	cashbackType: string;
	groupSize: any;
	extraCharges: number;
	isPricingInclusiveOfExtraCharges: boolean;
}

export interface UserBillablePriceV2 {
	currency: Currency['code'];
	currencyDecisionSource: keyof typeof CurrencyDecisionSource;
	value: number;
	cardCurrency: Currency['code'] | null;
}
