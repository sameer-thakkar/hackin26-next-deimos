import React, { useEffect, useRef } from 'react';
import type {
	Feature,
	GeoJsonProperties,
	MultiPolygon,
	Polygon,
} from 'geojson';
import type { Boundary } from 'src/types/booking';

import type { OverlayConfig } from '@headout/aer/src/molecules/GoogleMap';
import GoogleMap, { OverlayType } from '@headout/aer/src/molecules/GoogleMap';
import { Box, Icon } from '@headout/eevee';
import LocationFilled from '@headout/onix/web/ui/fill/LocationFilled';

import {
	AREA_PICKER_MAP_CONTAINER_ID,
	DEFAULT_MAP_OPTIONS,
	EVENT,
	MAP_ID,
	PLACE_FIELDS,
} from 'Components/common/pickupFieldCheckout/constants';
import { usePickupContext } from 'Components/common/pickupFieldCheckout/contexts/pickupContext';
import {
	pickupMapContainerStyles,
	pickupMapMarkerStyles,
} from 'Components/common/pickupFieldCheckout/styles';
import type { TAreaLocationPickerProps } from 'Components/common/pickupFieldCheckout/types';
import RenderOneOf from 'Components/common/renderOneOf';

import LocationTickFilled from 'Assets/svg/LocationTickFilled';

import { trackEvent } from 'Utils/analytics';
import { createNodeFromReactElement } from 'Utils/common/createNodeFromReactElement';
import { useGoogleMapsScript } from 'Utils/common/googleMapsScriptLoader';
import {
	clearMarkers,
	fitBoundsWithBottomPadding,
	getExtendedBoundsFromBoundaries,
	getMergedGeoJSON,
	isPointInPolygon,
	isPointInPolygons,
	isValidLatLng,
	isValidLocation,
} from 'Utils/pickupFieldCheckoutScreen';

import colors from 'Static/typography/colors';

export const AreaLocationPicker = ({
	boundaries,
}: TAreaLocationPickerProps) => {
	const { setSelectedLocation, selectedLocation, setIsLoadingLocation } =
		usePickupContext();
	const { isLoaded, error } = useGoogleMapsScript();
	const mapRef = useRef<google.maps.Map | null>(null);
	const geoJSONBoundariesRef = useRef<
		(Feature<Polygon | MultiPolygon, GeoJsonProperties> | null)[]
	>([]);
	const markersRef = useRef<google.maps.marker.AdvancedMarkerElement[]>([]);
	const isProcessingClickRef = useRef(false);
	const clickListenerRef = useRef<google.maps.MapsEventListener | null>(null);
	const initialZoomRef = useRef<number | null>(null);
	const isInitialLoadRef = useRef(true);
	const boundsListenerRef = useRef<google.maps.MapsEventListener | null>(
		null,
	);

	const getMarker = (
		latLng: google.maps.LatLng,
		isInsidePolygon: boolean,
		map: google.maps.Map,
	) => {
		const customMarker = (
			<Box
				className={pickupMapMarkerStyles}
				data-selected={isInsidePolygon}
			>
				<RenderOneOf
					positionalConditions={[isInsidePolygon, !isInsidePolygon]}
				>
					<Icon svg={LocationTickFilled} height={54} width={54} />
					<Icon svg={LocationFilled} height={42} width={42} />
				</RenderOneOf>
			</Box>
		);

		const markerView = new google.maps.marker.AdvancedMarkerElement({
			map,
			position: latLng,
			content: createNodeFromReactElement(customMarker),
		});

		markerView?.addListener('click', () => {
			markerView.map = null;
			const currentMarkers = markersRef.current;
			if (!currentMarkers?.length) return;

			markersRef.current = currentMarkers.filter(
				marker => marker !== markerView,
			);

			trackEvent({
				eventName: EVENT.NAME.SMART_PICKUPS_LOCATION_DESELECTED,
				[EVENT.PROPERTY.TYPE]: EVENT.TYPE.AREA,
				[EVENT.PROPERTY.SOURCE]: EVENT.SOURCE.MAP,
				[EVENT.PROPERTY.VIEW]: EVENT.VIEW.MAP_VIEW,
				[EVENT.PROPERTY.LOCATION]: selectedLocation,
			});

			setSelectedLocation(null);
		});

		return markerView;
	};

	useEffect(() => {
		return () => {
			clickListenerRef.current?.remove();
			clickListenerRef.current = null;
			if (boundsListenerRef.current) {
				google.maps.event.removeListener(boundsListenerRef.current);
				boundsListenerRef.current = null;
			}
		};
	}, []);

	useEffect(() => {
		if (boundaries && boundaries.length > 0) {
			geoJSONBoundariesRef.current = getMergedGeoJSON(boundaries);
		}
	}, [boundaries]);

	const getPolygons = (): OverlayConfig[] => {
		const currentBoundaries =
			boundaries && boundaries.length > 0
				? getMergedGeoJSON(boundaries)
				: geoJSONBoundariesRef.current;

		return currentBoundaries
			?.map(
				(
					boundary: Feature<
						Polygon | MultiPolygon,
						GeoJsonProperties
					> | null,
					index: number,
				) => {
					if (!boundary || boundary.geometry.type !== 'Polygon')
						return null;
					return {
						id: `polygon-${index}`,
						type: OverlayType.POLYGON,
						data: boundary as Feature<Polygon, GeoJsonProperties>,
						editable: false,
						clickable: false,
						options: {
							strokeColor: colors.PURPS,
							strokeWeight: 3,
							fillColor: 'transparent',
							fillOpacity: 0,
						},
					};
				},
			)
			.filter(
				(boundary): boundary is NonNullable<typeof boundary> =>
					boundary !== null,
			) as OverlayConfig[];
	};

	const getMapBounds = (map: google.maps.Map, boundaries: Boundary[]) => {
		if (!window.google || !window.google.maps || !map) {
			return;
		}
		const extendedBounds = getExtendedBoundsFromBoundaries(boundaries, 0);
		if (!extendedBounds) return;

		// Validate that all bounds values are valid numbers
		if (
			!isValidLatLng(
				new google.maps.LatLng(
					extendedBounds.south,
					extendedBounds.west,
				),
			) ||
			!isValidLatLng(
				new google.maps.LatLng(
					extendedBounds.north,
					extendedBounds.east,
				),
			)
		) {
			return;
		}

		if (isInitialLoadRef.current) {
			map.fitBounds({
				north: extendedBounds.north,
				south: extendedBounds.south,
				east: extendedBounds.east,
				west: extendedBounds.west,
			});
			boundsListenerRef.current = google.maps.event.addListenerOnce(
				map,
				'bounds_changed',
				() => {
					const zoom = map.getZoom() ?? 14;

					map.fitBounds({
						north: extendedBounds.north,
						south: extendedBounds.south,
						east: extendedBounds.east,
						west: extendedBounds.west,
					});

					initialZoomRef.current = zoom;
					isInitialLoadRef.current = false;
					if (boundsListenerRef.current) {
						google.maps.event.removeListener(
							boundsListenerRef.current,
						);
						boundsListenerRef.current = null;
					}
				},
			);
		} else {
			// For subsequent calls, we can use the current zoom
			const currentZoom = initialZoomRef.current || 14;

			const latLngBounds = new window.google.maps.LatLngBounds(
				new window.google.maps.LatLng(
					extendedBounds.south,
					extendedBounds.west,
				),
				new window.google.maps.LatLng(
					extendedBounds.north,
					extendedBounds.east,
				),
			);

			if (initialZoomRef.current) {
				map.setZoom(initialZoomRef.current);
				map.setCenter(latLngBounds.getCenter());
			} else {
				map.fitBounds({
					north: extendedBounds.north,
					south: extendedBounds.south,
					east: extendedBounds.east,
					west: extendedBounds.west,
				});
			}
		}
	};

	useEffect(() => {
		if (mapRef.current && boundaries?.length > 0) {
			getMapBounds(mapRef.current, boundaries);
		}
	}, [boundaries]);

	useEffect(() => {
		if (mapRef.current && selectedLocation) {
			if (selectedLocation !== null) {
				markersRef.current = clearMarkers(markersRef.current);

				const marker = getMarker(
					new google.maps.LatLng(
						selectedLocation.latitude,
						selectedLocation.longitude,
					),
					!selectedLocation.invalidLocation,
					mapRef.current,
				);
				markersRef.current.push(marker);
			}

			if (selectedLocation.invalidLocation) {
				// For invalid locations, show both marker and polygon by extending bounds to include the marker
				const extendedBounds = getExtendedBoundsFromBoundaries(
					boundaries,
					0,
				);
				if (extendedBounds) {
					const bounds = {
						north: Math.max(
							extendedBounds.north,
							selectedLocation.latitude,
						),
						south: Math.min(
							extendedBounds.south,
							selectedLocation.latitude,
						),
						east: Math.max(
							extendedBounds.east,
							selectedLocation.longitude,
						),
						west: Math.min(
							extendedBounds.west,
							selectedLocation.longitude,
						),
					};

					fitBoundsWithBottomPadding(mapRef.current, bounds, 100);
				}
			} else if (isValidLocation(selectedLocation)) {
				if (initialZoomRef.current) {
					mapRef.current.setZoom(initialZoomRef.current);
					mapRef.current.setCenter(
						new google.maps.LatLng(
							selectedLocation.latitude,
							selectedLocation.longitude,
						),
					);
				} else {
					getMapBounds(mapRef.current, boundaries);
				}
			}
		} else if (mapRef.current && boundaries?.length > 0) {
			getMapBounds(mapRef.current, boundaries);
			markersRef.current = clearMarkers(markersRef.current);
		}
	}, [selectedLocation, boundaries]);

	const handleTouchStart = (e: React.TouchEvent) => {
		e.stopPropagation();
	};

	const handleTouchMove = (e: React.TouchEvent) => {
		e.stopPropagation();
	};

	const handleTouchEnd = (e: React.TouchEvent) => {
		e.stopPropagation();
	};

	if (error || !isLoaded) {
		return null;
	}

	const fetchGeocode = async (latLng: google.maps.LatLng) => {
		const geocoder = new window.google.maps.Geocoder();

		const geocodeResult = await new Promise<google.maps.GeocoderResult>(
			(resolve, reject) => {
				geocoder.geocode(
					{ location: latLng },
					(
						results: google.maps.GeocoderResult[] | null,
						status: google.maps.GeocoderStatus,
					) => {
						if (status === 'OK' && results?.[0]) {
							resolve(results[0]);
						} else {
							reject(new Error(`Geocoding failed: ${status}`));
						}
					},
				);
			},
		);

		return geocodeResult;
	};

	const fetchPlace = async (placeId: string) => {
		const place = new google.maps.places.Place({
			id: placeId,
			requestedLanguage: 'en',
		});

		await place.fetchFields({
			fields: [PLACE_FIELDS.DISPLAY_NAME, PLACE_FIELDS.FORMATTED_ADDRESS],
		});

		return place;
	};

	const handleMapLoad = (map: google.maps.Map) => {
		getMapBounds(map, boundaries);
		mapRef.current = map;

		if (selectedLocation !== null) {
			markersRef.current = clearMarkers(markersRef.current);

			const marker = getMarker(
				new google.maps.LatLng(
					selectedLocation.latitude,
					selectedLocation.longitude,
				),
				!selectedLocation.invalidLocation,
				map,
			);
			markersRef.current.push(marker);
		}

		if (window.google && boundaries?.length > 0) {
			clickListenerRef.current?.remove();
			clickListenerRef.current = map.addListener(
				'click',
				async (event: google.maps.MapMouseEvent) => {
					trackEvent({
						eventName:
							EVENT.NAME.SMART_PICKUPS_LOCATION_MAP_AREA_CLICKED,
						type: EVENT.TYPE.AREA,
					});
					if (isProcessingClickRef.current) {
						return;
					}

					if (!event.latLng) return;

					try {
						isProcessingClickRef.current = true;

						markersRef.current = clearMarkers(markersRef.current);

						const latLng = event.latLng;
						const isInsidePolygon = isPointInPolygons(
							latLng,
							boundaries,
						);

						const markerView = getMarker(
							latLng,
							isInsidePolygon,
							map,
						);

						markersRef.current.push(markerView);

						setIsLoadingLocation(true);

						const tempLocation = {
							latitude: latLng.lat(),
							longitude: latLng.lng(),
							id: 0,
							placeId: '',
							displayName: '',
							address: '',
							invalidLocation: !isInsidePolygon,
							timingConfig: null,
							note: null,
						};
						setSelectedLocation(tempLocation);

						const geocodeResult = await fetchGeocode(latLng);

						const placeId = geocodeResult.place_id;
						if (placeId) {
							const place = await fetchPlace(placeId);
							const boundary = boundaries.find(boundary =>
								isPointInPolygon(latLng, boundary),
							);
							const timingConfig = boundary?.timingConfig;
							const note = boundary?.note;

							const newLocation = {
								latitude: latLng.lat(),
								longitude: latLng.lng(),
								id: 0,
								placeId,
								displayName: place.displayName || '',
								address: place.formattedAddress || '',
								invalidLocation: !isInsidePolygon,
								timingConfig,
								note,
							};
							setSelectedLocation(newLocation);
							trackEvent({
								eventName: 'Smart Pickups Location Selected',
								type: 'Area',
								source: 'Map',
								view: 'MapView',
								isValid: isInsidePolygon ? 'Valid' : 'Invalid',
								location: newLocation,
							});
						}
						setIsLoadingLocation(false);
						isProcessingClickRef.current = false;
					} catch (error) {
						isProcessingClickRef.current = false;
						setIsLoadingLocation(false);
					}
				},
			);
		}
	};

	return (
		<Box
			className={pickupMapContainerStyles}
			onTouchStart={handleTouchStart}
			onTouchMove={handleTouchMove}
			onTouchEnd={handleTouchEnd}
		>
			<GoogleMap
				apiKey={process.env.NEXT_PUBLIC_PICKUP_GOOGLE_API_KEY!}
				mapId={MAP_ID}
				containerId={AREA_PICKER_MAP_CONTAINER_ID}
				onMapLoad={handleMapLoad}
				options={DEFAULT_MAP_OPTIONS}
				overlays={getPolygons()}
			/>
		</Box>
	);
};

export default AreaLocationPicker;
