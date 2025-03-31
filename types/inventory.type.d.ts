type InventoryApiV7Response = {
	availabilities: AvailabilityType[];
	currencyCode: string;
	fromDate: string;
	seatingChartUpload?: {
		id: number;
		tourGroupId: number;
		type: string;
		url: string;
	};
	seatmapEmbeddedUrlV2?: string;
	seatmapEmbeddedUrl?: string;
	toDate: string;
};

type AvailabilityType = {
	endTime: string;
	paxAvailability: PaxAvailability[];
	paxValidation: {
		[k: string]: PaxValidation;
	};
	priceProfile: PriceProfile;
	startDate: string;
	startTime: string;
	tourId: number;
};

type PaxAvailability = {
	availability: 'LIMITED' | 'UNLIMITED';
	paxTypes: string[];
	remaining: number;
};

type PaxValidation = {
	ageFrom: number | null;
	ageTo: number | null;
	description: string;
	displayName: string;
	maxPax: number;
	minPax: number;
};

type PriceProfile = {
	groups?: PaxPrice[];
	persons?: PaxPrice[];
	priceProfileType: 'PER_PERSON' | 'PER_GROUP';
};

type PaxPrice = {
	discount: number;
	listingPrice: number;
	retailPrice: number;
	type: string;
	people?: number;
};
