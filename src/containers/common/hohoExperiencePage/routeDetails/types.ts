import type { TItineraryMap } from '../routeMap/types';

export type TItinerary = {
	active: boolean;
	details: Record<string, any>;
	id: number;
	map: TItineraryMap;
	name: string;
	sections: Record<string, any>[];
	subCategoryId?: number;
};

export type TRouteDetails = {
	routeData: TItinerary;
	activeRouteIndex: number;
	showHoHoExperimentV2?: boolean;
};
