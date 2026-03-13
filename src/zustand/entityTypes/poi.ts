// Reusable base types
export type TContentItem = {
	label: string;
	description: string | null;
	customDescription: string;
	icon: string | null;
};

export type TContentItemWithPlaceholder = TContentItem & {
	placeholderValue: string | null;
};

export type TContentItemWithImage = {
	name: string;
	description: string;
	imageUrl: string;
};

export type TPoiOperatingDaySchedule = {
	dayOfWeek: string;
	openingTime: string | null;
	closingTime: string | null;
	lastEntryTime: string | null;
	closed: boolean;
};

export type TPoiOperatingSchedule = {
	startDate: string;
	endDate: string;
	scheduleName: string;
	operatingDaySchedules: TPoiOperatingDaySchedule[];
};

export type TPoiLocation = {
	latitude: number;
	longitude: number;
	address: string;
	city: string;
	country: string;
	postalCode: string;
};

export type TPoiTransportation = {
	modeOfTransport: string;
	nearestStop: string | null;
	nearestStopLatitude: number | null;
	nearestStopLongitude: number | null;
	distanceOfStopFromPoi: number | null;
	walkingTimeFromStopToPoi: number | null;
	description: string;
};

type TPoiDescription = {
	description: string;
	type: string;
};

type TPoiReasonToVisit = TContentItemWithImage & {
	heading: string;
};

type TPoiDiningOption = TContentItemWithImage & {
	cuisineType: string | null;
};

type TPoiBestTimeToVisit = {
	weekdayVsWeekend?: string;
	peakSeasonVsLowSeason?: string;
};

type TPoiContentData = {
	name?: string;
	nickname?: string | null;
	description?: TPoiDescription[];
	topReasonsToVisits?: TPoiReasonToVisit[];
	facts?: Array<{ content: string }>;
	visitingTips?: Array<{ content: string }>;
	attractionAndMustSeeFeatures?: TContentItemWithImage[];
	diningOptions?: TPoiDiningOption[];
	exhibitions?: any[];
	entrances?: TContentItemWithImage[];
	transportationOptions?: TPoiTransportation[];
	timingNotes?: string;
	itemRestrictions?: TContentItem[];
	guestRestrictions?: TContentItemWithPlaceholder[];
	amenities?: TContentItem[];
	accessibility?: TContentItem[];
	clothingRestrictions?: any[];
	baggageRestrictions?: TContentItem[];
	faqs?: any[];
	museumGalleries?: any[];
	museumFeaturedExhibits?: any[];
	zoosAndAquariumsHabitatZones?: any[];
	zoosAndAquariumsAnimals?: any[];
	themeParkRideDetails?: any[];
	themeParkZones?: any[];
	observationDeckInfo?: any[];
	timingDescription?: string;
	bestTimeToVisitContent?: TPoiBestTimeToVisit;
};

type TPoiContent = {
	language: string;
	data: TPoiContentData;
};

export type TPoi = {
	id: number;
	name: string;
	type: string;
	subType: string | null;
	parentPOIId: number | null;
	childPOIIds: number[];
	linkedCollectionId: number | null;
	linkedTourGroups: number[];
	nature: string | null;
	yearOpened: number | null;
	unescoYear: number | null;
	architectedBy: string | null;
	architecturalStyle: string | null;
	visitorsPerYear: number | null;
	seatingCapacity: number | string | null;
	expectedWaitTime: { standard?: string } | null;
	bestTimeToVisit: number | string | null;
	recommendedDuration: string | null;
	location: TPoiLocation;
	operatingSchedules: TPoiOperatingSchedule[];
	content: TPoiContent;
	holidays: string[];
	freeEntryDays: string[];
};
