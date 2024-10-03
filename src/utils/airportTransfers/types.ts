export type TAirportTransfersFetchQuotesResponse = {
	sourceAddress: Address;
	destinationAddress: Address;
	pickupDateTime: Date;
	paxTypeMap: PaxTypeMap;
	quotes: Quote[];
};

type Address = {
	enteredAddress: null;
	iataCode: null;
	googlePlaceID: null;
	coordinates: Coordinates;
	resolvedAddress: string;
};

type Coordinates = {
	latitude: number;
	longitude: number;
};

type PaxTypeMap = {
	adult: number;
};

type Quote = {
	quoteId: string;
	price: Price;
	priceCurrency: string;
	expiryUTC: Date;
	vehicle: Vehicle;
	addons: Addon[];
};

type Addon = {
	addonId: string;
	price: Price;
	priceCurrency: string;
	addonType: AddonType;
	addonInfo: null;
	maxCount: number;
};

type AddonType =
	| 'MEET_GREET'
	| 'BABY_SEAT'
	| 'BOOSTER_SEAT'
	| 'EXTRA_STOP'
	| 'PETS'
	| 'SPECIAL_LUGGAGE';

type Price = {
	listingPrice: number;
	netPrice: number;
	retailPrice: number;
	sellingPrice: number;
};

type Vehicle = {
	vehicleCategory: string;
	vehicleExtraInfo: null;
	paxCapacity: PaxCapacity;
	luggageCapacity: number;
	vehicleImageUrl: string;
};

type PaxCapacity = {
	GENERAL: number;
};
