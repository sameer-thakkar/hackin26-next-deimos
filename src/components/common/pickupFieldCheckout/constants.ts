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

const MAP_STYLES = [
	{
		featureType: 'all',
		elementType: 'labels.text',
		stylers: [
			{
				color: '#878787',
			},
		],
	},
	{
		featureType: 'all',
		elementType: 'labels.text.stroke',
		stylers: [
			{
				visibility: 'off',
			},
		],
	},
	{
		featureType: 'landscape',
		elementType: 'all',
		stylers: [
			{
				color: '#f9f5ed',
			},
		],
	},
	{
		featureType: 'road.highway',
		elementType: 'all',
		stylers: [
			{
				color: '#f5f5f5',
			},
		],
	},
	{
		featureType: 'road.highway',
		elementType: 'geometry.stroke',
		stylers: [
			{
				color: '#c9c9c9',
			},
		],
	},
	{
		featureType: 'water',
		elementType: 'all',
		stylers: [
			{
				color: '#aee0f4',
			},
		],
	},
];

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

export const BASE_TOOLTIP_Z = 100_000;

export const EVENT = {
	NAME: {
		SMART_PICKUPS_SECTION_CLICKED: 'Smart Pickups Section Clicked',
		SMART_PICKUPS_SECTION_VIEWED: 'Smart Pickups Section Viewed',
		SMART_PICKUPS_SECTION_CLOSED: 'Smart Pickups Section Closed',
		SMART_PICKUPS_LOCATION_DESELECTED: 'Smart Pickups Location Deselected',
		SMART_PICKUPS_LOCATION_MAP_AREA_CLICKED:
			'Smart Pickups Location Map Area Clicked',
		SMART_PICKUPS_LOCATION_CONFIRM_CLICKED:
			'Smart Pickups Location Confirm Clicked',
		SMART_PICKUPS_LOCATION_CLEARED: 'Smart Pickups Location Cleared',
		SMART_PICKUPS_LOCATION_SELECTED: 'Smart Pickups Location Selected',
		SMART_PICKUPS_LOCATE_ON_MAP_CLICKED:
			'Smart Pickups Locate on Map Clicked',
		SMART_PICKUPS_LOCATE_ON_MAP_VIEWED:
			'Smart Pickups Locate on Map Viewed',
		SMART_PICKUPS_SEARCH_CLEARED: 'Smart Pickups Search Cleared',
		SMART_PICKUPS_SEARCH_RESULT_CLICKED:
			'Smart Pickups Search Result Clicked',
		SMART_PICKUPS_SEARCH_INITIATED: 'Smart Pickups Search Initiated',
		SMART_PICKUPS_LIST_VIEW_PAGE_VIEWED:
			'Smart Pickups List View Page Viewed',
		SMART_PICKUPS_MAP_PAGE_VIEWED: 'Smart Pickups Map Page Viewed',
		SMART_PICKUPS_VIEW_LIST_CLICKED: 'Smart Pickups View List Clicked',
	},
	TYPE: {
		PREDEFINED: 'Predefined',
		AREA: 'Area',
	},
	SOURCE: {
		MAP: 'Map',
		SEARCH_PREDEFINED: 'SearchPredefined',
		SEARCH_PREDICTION: 'SearchPrediction',
	},
	VIEW: {
		MAP_VIEW: 'MapView',
		LIST_VIEW: 'ListView',
	},
	LOCATION_VALIDITY: {
		VALID: 'Valid',
		INVALID: 'Invalid',
	},
	PROPERTY: {
		LOCATION: 'Location',
		INVALID_LOCATION: 'Invalid Location',
		SOURCE: 'Source',
		VIEW: 'View',
		VALIDITY: 'Is Valid',
		TYPE: 'Type',
		IS_COMBO: 'Is Combo',
	},
};
