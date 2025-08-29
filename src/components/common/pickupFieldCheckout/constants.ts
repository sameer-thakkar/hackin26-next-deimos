export const GEOJSON = {
	FEATURE: 'Feature' as const,
	POLYGON: 'Polygon' as const,
	FEATURE_COLLECTION: 'FeatureCollection' as const,
};

export const PLACE_FIELDS = {
	DISPLAY_NAME: 'displayName',
	FORMATTED_ADDRESS: 'formattedAddress',
	LOCATION: 'location',
};

export const MAP_ID = 'map-editor';
export const PREDEFINED_PICKER_MAP_CONTAINER_ID = 'google-map-script';
export const AREA_PICKER_MAP_CONTAINER_ID = 'google-map-script';

export const DEFAULT_MAP_OPTIONS = {
	clickableIcons: false,
	zoomControl: false,
	fullscreenControl: false,
	mapTypeControl: false,
	streetViewControl: false,
	gestureHandling: 'greedy',
};

export const LOCATION_TYPE = {
	PREDEFINED: 'PREDEFINED',
	AREA: 'AREA',
};

export enum LOCATION_SOURCE {
	PREDEFINED = 'predefined',
	PREDICTION = 'prediction',
}

export const CONFIRMATION_STATE = {
	HIDDEN: 'hidden' as const,
	SLIDING_IN: 'sliding-in' as const,
	VISIBLE: 'visible' as const,
	SLIDING_OUT: 'sliding-out' as const,
};
