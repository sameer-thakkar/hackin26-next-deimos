import type { Itinerary } from 'Containers/common/Itinerary/interface';

export type TItineraryLocationPoint = {
	latitude: number;
	longitude: number;
	placeId?: string;
};

export type TItineraryMap = {
	active: boolean;
	itineraryRoute?: {
		active: boolean;
		polyline?: string;
		polylineColor?: string;
	};
};

export type TRouteMap = {
	routeMapData: TItineraryMap;
	routeName: string;
	sectionName: string;
	itinerary: Itinerary;
	showHoHoExperimentV2?: boolean;
};
