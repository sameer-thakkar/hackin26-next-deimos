interface PriceProfile {
	priceProfileType: string;
	persons: Person[];
	groups: any[];
	people: number;
}

interface Person {
	type: string;
	retailPrice: number;
	listingPrice: number;
	discount: number;
}

interface PaxAvailability {
	remaining: number;
	availability: string;
	paxTypes: string[];
}

type PaxValidation = Record<
	string,
	{
		displayName: string;
		description: string;
		minPax: number;
		maxPax: number;
		ageFrom: number;
		ageTo: number | null;
	}
>;

interface UserField {
	id: number;
	errorMessage: string | null;
	required: boolean;
	tourId: number;
	maxLength: number | null;
	maxValue: number | null;
	minLength: number | null;
	minValue: number | null;
	value: string;
	level: string;
	name: string;
	tourUserCustomFieldEnumValues: any[] | null;
	displayName: string;
	dataType: string;
}

interface AdditionalProperty {
	type: string;
	value: string;
}

export interface Tour {
	userFields: UserField[];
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
	primaryVariantName: string | null;
	productId: number;
	ticketDeliveryInfo: any | null;
	confirmedTicketInfo: any | null;
	variantInfo: string;
	language: string;
	boosterTags: any[];
	additionalPropertiesV2: AdditionalProperty[];
}

interface Inventory {
	startDate: string;
	startTime: string;
	tourId: number;
	vendorId: number;
	endTime: string;
	priceProfile: PriceProfile;
	paxAvailability: PaxAvailability[];
	paxValidation: PaxValidation;
}

interface ClosestAvailable {
	closestAvailableDate: string;
	closestAvailableInventory: Inventory;
	closestAvailableStrDate: string;
	isFutureDate: boolean;
}

export type VariantCardProps = {
	tourId: string;
	langSelected: string;
	tgid: string;
	variantId: number;
	closestAvailable: ClosestAvailable | null;
	tour: Tour;
	inventory: Inventory;
	scheduleInventory: Inventory;
	offer?: boolean;
	currency: any;
	hasOtherPrices: boolean;
	isAvailable: boolean;
	isOpenDated: boolean;
	onClosestAvailableClick: (val?: any) => void;
};

export type LanguageVariantSwipeSheetProps = {
	langSelected: string;
	id: string;
	onClosestAvailableClick: (val?: any) => void;
	dateChangeBanner?: React.ReactNode | null;
};
