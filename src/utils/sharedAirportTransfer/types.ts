import type { TOUR_PROPERTY_TYPE } from 'Constants/sharedAirportTransfers';

export interface ITour {
	userFields: Record<string, any>[];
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
	primaryVariantName: null;
	productId: number;
	ticketDeliveryInfo: null;
	confirmedTicketInfo: null;
	variantInfo: string;
	language: string;
	boosterTags: any[];
	additionalPropertiesV2: AdditionalProperty[];
}

export type AdditionalProperty = {
	type: (typeof TOUR_PROPERTY_TYPE)[keyof typeof TOUR_PROPERTY_TYPE];
	value: string;
	localisedContent: {
		type: string;
		value: string;
	};
};

export type TTourIdPropertiesMap = {
	[key: number]: AdditionalProperty[];
};
