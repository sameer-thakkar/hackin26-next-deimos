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
	routeSectionsData: Record<string, any>[];
	routeMapData: TItineraryMap;
	isMobile: boolean;
	routeName: string;
	sectionName: string;
};
