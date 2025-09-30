import { booleanIntersects, union } from '@turf/turf';
import type {
	Feature,
	FeatureCollection,
	GeoJsonProperties,
	MultiPolygon,
	Polygon,
} from 'geojson';
import type { Boundary, UserField } from 'src/types/booking';

import type { PolygonFeature } from '@headout/aer/src/molecules/GoogleMap';

import {
	GEOJSON,
	LOCATION_SOURCE,
	LOCATION_TYPE,
} from 'Components/common/pickupFieldCheckout/constants';
import type { TPickupLocation } from 'Components/common/pickupFieldCheckout/types';

import { FIELD_DATA_TYPE } from 'Constants/constants';

export function getExtendedBoundsFromBoundaries(
	boundaries: Boundary[],
	padding = 0.05,
): google.maps.LatLngBoundsLiteral | null {
	if (!boundaries || boundaries.length === 0 || !window?.google) return null;
	const bounds = new window.google.maps.LatLngBounds();
	boundaries.forEach(boundary => {
		const coords = boundary?.metadata?.geojson?.coordinates?.[0] || [];
		coords.forEach((coord: number[]) => {
			if (!Array.isArray(coord) || coord.length < 2) return;
			bounds.extend(new window.google.maps.LatLng(coord[1], coord[0]));
		});
	});
	if (bounds.isEmpty()) return null;
	const ne = bounds.getNorthEast();
	const sw = bounds.getSouthWest();
	return {
		north: ne.lat() + padding,
		south: sw.lat() - padding,
		east: ne.lng() + padding,
		west: sw.lng() - padding,
	};
}

export const getGeoJSONFromBoundaries = (
	boundaries: Boundary[],
): PolygonFeature[] => {
	return boundaries?.map((boundary: Boundary) => {
		return getGeoJSONFromBoundary(boundary);
	});
};

export const getGeoJSONFromBoundary = (boundary: Boundary): PolygonFeature => {
	const metadata = boundary.metadata;
	const geojson = metadata.geojson;
	return {
		type: GEOJSON.FEATURE,
		geometry: {
			type: GEOJSON.POLYGON,
			coordinates: geojson.coordinates,
		},
		properties: {},
	};
};

export const getMergedGeoJSON = (
	boundaries: Boundary[],
): (Feature<Polygon | MultiPolygon, GeoJsonProperties> | null)[] => {
	const geoJSONBoundaries = getGeoJSONFromBoundaries(boundaries);
	if (geoJSONBoundaries.length === 0) return [];

	const groups: Array<FeatureCollection<Polygon>> = [];
	geoJSONBoundaries.forEach((boundary: PolygonFeature) => {
		let added = false;
		for (const group of groups) {
			for (const groupBoundary of group.features) {
				if (booleanIntersects(boundary, groupBoundary)) {
					group.features.push(boundary);
					added = true;
					break;
				}
			}
			if (added) break;
		}

		if (!added) {
			groups.push({
				type: GEOJSON.FEATURE_COLLECTION,
				features: [boundary],
			});
		}
	});

	const mergedBoundaries = groups.map((group: FeatureCollection<Polygon>) => {
		if (group.features.length === 1) {
			return group.features[0];
		}
		return union(group);
	});

	return mergedBoundaries;
};

export const getPolygonFromBoundary = (
	boundary: PolygonFeature,
): google.maps.Polygon | null => {
	if (!boundary || !boundary.geometry) return null;
	const paths = boundary.geometry.coordinates[0].map(
		(coord: number[]) => new google.maps.LatLng(coord[1], coord[0]),
	);
	return new google.maps.Polygon({ paths });
};

export const isPointInPolygons = (
	latLng: google.maps.LatLng,
	boundaries: Boundary[],
) => {
	if (!boundaries || boundaries.length === 0) return false;
	const geoJSONBoundaries = getGeoJSONFromBoundaries(boundaries);
	if (geoJSONBoundaries.length === 0) return false;

	const polygons = geoJSONBoundaries.map((boundary: PolygonFeature) => {
		return getPolygonFromBoundary(boundary);
	});

	return polygons.some(polygon =>
		polygon
			? google.maps.geometry.poly.containsLocation(latLng, polygon)
			: false,
	);
};

export const isPointInPolygon = (
	latLng: google.maps.LatLng | null | undefined,
	boundary: Boundary,
) => {
	if (!boundary || !latLng || !isValidLatLng(latLng)) return false;
	const geoJSONBoundary = getGeoJSONFromBoundary(boundary);
	if (!geoJSONBoundary || !geoJSONBoundary.geometry) return false;

	const polygon = getPolygonFromBoundary(geoJSONBoundary);
	if (!polygon) return false;

	return google.maps.geometry.poly.containsLocation(latLng, polygon);
};

export const isValidLocation = (location: TPickupLocation): boolean => {
	return (
		location &&
		typeof location.latitude === 'number' &&
		typeof location.longitude === 'number' &&
		!isNaN(location.latitude) &&
		!isNaN(location.longitude) &&
		location.latitude >= -90 &&
		location.latitude <= 90 &&
		location.longitude >= -180 &&
		location.longitude <= 180
	);
};

export const isValidLatLng = (latLng: google.maps.LatLng): boolean => {
	return (
		latLng &&
		typeof latLng.lat() === 'number' &&
		typeof latLng.lng() === 'number' &&
		!isNaN(latLng.lat()) &&
		!isNaN(latLng.lng()) &&
		latLng.lat() >= -90 &&
		latLng.lat() <= 90 &&
		latLng.lng() >= -180 &&
		latLng.lng() <= 180
	);
};

export const clearMarkers = (
	markers: google.maps.marker.AdvancedMarkerElement[],
) => {
	markers.forEach((marker: google.maps.marker.AdvancedMarkerElement) => {
		marker.map = null;
	});
	return [];
};

export const getPickupLocationField = (
	userFields: UserField[],
): UserField | undefined => {
	return userFields?.find(
		(field: UserField) =>
			field.dataType === FIELD_DATA_TYPE.PICKUP_LOCATION,
	);
};

export const getPickupLocationFieldIndex = (
	userFields: UserField[],
): number => {
	return userFields?.findIndex(
		(field: UserField) =>
			field.dataType === FIELD_DATA_TYPE.PICKUP_LOCATION,
	);
};

// Common function to adjust map center with popup offset
const adjustMapCenterWithOffset = (
	map: google.maps.Map,
	center: google.maps.LatLng,
	paddingPx: number,
) => {
	const projection = map.getProjection();
	if (!projection) {
		map.setCenter(center);
		return;
	}

	const zoom = map.getZoom() || 16;
	const scale = Math.pow(2, zoom);
	const degreesPerPixel = 180 / (256 * scale);

	// Calculate lat offset (negative to move up)
	const latOffset = -(paddingPx * degreesPerPixel);

	// Create new center point with offset
	const offsetCenter = new google.maps.LatLng(
		center.lat() + latOffset,
		center.lng(),
	);

	map.setCenter(offsetCenter);
};

export const setMapCenter = (
	map: google.maps.Map,
	latLng: google.maps.LatLng,
	paddingPx: number = 200,
) => {
	// Set zoom first, then adjust center with offset
	map.setZoom(16);

	// Applied a small delay toensure zoom is applied before calculating offset
	setTimeout(() => {
		adjustMapCenterWithOffset(map, latLng, paddingPx);
	}, 50);
};

export const fitBoundsWithBottomPadding = (
	map: google.maps.Map,
	bounds: {
		north: number;
		south: number;
		east: number;
		west: number;
	},
	paddingPx: number = 200,
) => {
	// First fit bounds normally
	map.fitBounds(bounds, 100);

	// Then adjust center to account for popup height
	const currentCenter = map.getCenter();
	if (currentCenter) {
		adjustMapCenterWithOffset(map, currentCenter, paddingPx);
	}
};

export const isAreaLocationPickup = (location: UserField): boolean => {
	return location?.locationConfig?.locationType === LOCATION_TYPE.AREA;
};

export const isPredefinedLocationPickup = (location: UserField): boolean => {
	return location?.locationConfig?.locationType === LOCATION_TYPE.PREDEFINED;
};

export const getAddressContent = (
	locationField: UserField,
	location: TPickupLocation | null,
) => {
	if (!location) return '';
	let addressContent = '';
	let address = location?.address ?? '';
	let displayName = location?.displayName ?? '';
	if (
		isAreaLocationPickup(locationField) ||
		location?.source === LOCATION_SOURCE.PREDICTION
	) {
		addressContent = displayName;
		addressContent += address ? ', ' : '';

		const addressLower = address.toLowerCase();
		const displayNameLower = displayName.toLowerCase();

		if (addressLower.startsWith(displayNameLower)) {
			// Remove the displayName prefix from address
			const remainingAddress = address.substring(displayName.length);
			// Remove leading comma and space if they exist
			const cleanedAddress = remainingAddress.replace(/^[, ]+/, '');
			addressContent += cleanedAddress;
		} else {
			addressContent += address;
		}
	} else {
		addressContent = address;
	}

	return addressContent;
};

export const parseDistanceToMeters = (
	distanceText?: string,
): number | undefined => {
	if (!distanceText) {
		return undefined;
	}
	try {
		const match = distanceText.trim().match(/([\d.,]+)\s*(km|m)/i);
		if (!match) {
			return undefined;
		}
		const numericText = match[1].replace(',', '.');
		const unit = match[2].toLowerCase();
		const value = parseFloat(numericText);
		if (Number.isNaN(value)) {
			return undefined;
		}
		return unit === 'km' ? Math.round(value * 1000) : Math.round(value);
	} catch {
		return undefined;
	}
};

export const isInvalidSelectedLocation = (
	location: TPickupLocation | null,
): boolean => {
	return location?.invalidLocation ?? false;
};

export const shouldNotRenderMapUtil = (userField: UserField): boolean => {
	const predifinedLocationCount =
		userField?.locationConfig?.predefinedLocations?.length ?? 0;
	return (
		isPredefinedLocationPickup(userField) &&
		(predifinedLocationCount === 0 || predifinedLocationCount > 20)
	);
};

export const setIsMapViewUtil = (
	userField: UserField,
	boolean: boolean,
	setIsMapView: (isSerchView: boolean) => void,
	setWasMapView?: (wasMapView: boolean) => void,
) => {
	const shouldNotRenderMap = shouldNotRenderMapUtil(userField);
	if (shouldNotRenderMap && !boolean) {
		setIsMapView(false);
		setWasMapView?.(false);
		return;
	}
	setIsMapView(boolean);
	setWasMapView?.(boolean);
};

export const getCountryCodeFromPredefinedLocation = async (
	predefinedLocations: Array<{ latitude: number; longitude: number }>,
): Promise<string | null> => {
	if (!predefinedLocations?.length || !window.google?.maps?.Geocoder) {
		return null;
	}

	const firstLocation = predefinedLocations[0];
	const geocoder = new window.google.maps.Geocoder();

	return new Promise((resolve, reject) => {
		geocoder.geocode(
			{
				location: {
					lat: firstLocation.latitude,
					lng: firstLocation.longitude,
				},
			},
			(
				results: google.maps.GeocoderResult[] | null,
				status: google.maps.GeocoderStatus,
			) => {
				if (status === 'OK' && results?.[0]) {
					const countryComponent = results[0].address_components.find(
						component => component.types.includes('country'),
					);
					resolve(countryComponent?.short_name || null);
				} else {
					reject(new Error(`Geocoding failed: ${status}`));
				}
			},
		);
	});
};

export const getCountryCodeFromAreaBoundaries = async (
	boundaries: Array<{
		metadata: {
			geojson: {
				coordinates: number[][][];
			};
		};
	}>,
): Promise<string | null> => {
	if (!boundaries?.length || !window.google?.maps?.Geocoder) {
		return null;
	}

	const firstBoundary = boundaries[0];
	const coordinates = firstBoundary.metadata?.geojson?.coordinates;

	if (!coordinates?.[0]?.[0]) {
		return null;
	}

	// Get first vertex of first boundary
	const [lng, lat] = coordinates[0][0];
	const geocoder = new window.google.maps.Geocoder();

	return new Promise((resolve, reject) => {
		geocoder.geocode(
			{ location: { lat, lng } },
			(
				results: google.maps.GeocoderResult[] | null,
				status: google.maps.GeocoderStatus,
			) => {
				if (status === 'OK' && results?.[0]) {
					const countryComponent = results[0].address_components.find(
						component => component.types.includes('country'),
					);
					resolve(countryComponent?.short_name || null);
				} else {
					reject(new Error(`Geocoding failed: ${status}`));
				}
			},
		);
	});
};
