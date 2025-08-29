import React, { useEffect, useRef, useState } from 'react';
import type { PredefinedLocation } from 'src/types/booking';

import type { MapMarker } from '@headout/aer/src/molecules/GoogleMap';
import GoogleMap from '@headout/aer/src/molecules/GoogleMap';
import { Box, Icon } from '@headout/eevee';

import {
	DEFAULT_MAP_OPTIONS,
	LOCATION_SOURCE,
	MAP_ID,
	PREDEFINED_PICKER_MAP_CONTAINER_ID,
} from 'Components/common/pickupFieldCheckout/constants';
import { usePickupContext } from 'Components/common/pickupFieldCheckout/contexts/pickupContext';
import {
	pickupMapContainerStyles,
	pickupMapMarkerStyles,
} from 'Components/common/pickupFieldCheckout/styles';
import type {
	TPickupLocation,
	TPredefinedLocationPickerProps,
} from 'Components/common/pickupFieldCheckout/types';
import RenderOneOf from 'Components/common/renderOneOf';

import LocationStarFilled from 'Assets/svg/LocationStarFilled';
import LocationTickFilled from 'Assets/svg/LocationTickFilled';

import { createNodeFromReactElement } from 'Utils/common/createNodeFromReactElement';
import { useGoogleMapsScript } from 'Utils/common/googleMapsScriptLoader';
import { isValidLocation, setMapCenter } from 'Utils/pickupFieldCheckoutScreen';

const getMapMarkers = (
	predefinedLocations: PredefinedLocation[],
	mapRef: React.RefObject<google.maps.Map>,
	setSelectedLocation: (location: TPickupLocation | null) => void,
	selectedLocationRef: React.RefObject<TPickupLocation | null>,
) => {
	const validLocations = Array.isArray(predefinedLocations)
		? predefinedLocations.filter(isValidLocation)
		: [];

	if (validLocations.length === 0) {
		return [];
	}

	return validLocations.map((location: PredefinedLocation) => {
		const latLangLiteral = {
			lat: location.latitude,
			lng: location.longitude,
		};

		const isSelected = selectedLocationRef.current?.id === location.id;

		const customMarker = (
			<Box className={pickupMapMarkerStyles} data-selected={isSelected}>
				<RenderOneOf positionalConditions={[isSelected, !isSelected]}>
					<Icon svg={LocationTickFilled} height={54} width={54} />
					<Icon svg={LocationStarFilled} height={42} width={42} />
				</RenderOneOf>
			</Box>
		);

		return {
			position: latLangLiteral,
			title: location.displayName,
			customMarker: createNodeFromReactElement(customMarker),
			onClick: () => {
				const currentSelectedLocation = selectedLocationRef.current;
				if (currentSelectedLocation?.id === location.id) {
					setSelectedLocation(null);
					return;
				}
				const newLocation = {
					...location,
					source: LOCATION_SOURCE.PREDEFINED,
				};
				setSelectedLocation(newLocation);
				if (mapRef.current) {
					setMapCenter(
						mapRef.current,
						new google.maps.LatLng(
							location.latitude,
							location.longitude,
						),
					);
				}
			},
		};
	});
};

export const PredefinedLocationPicker = ({
	predefinedLocations,
}: TPredefinedLocationPickerProps) => {
	const { selectedLocation, setSelectedLocation, hideMap } =
		usePickupContext();
	const { isLoaded, error } = useGoogleMapsScript();
	const mapRef = useRef<google.maps.Map | null>(null);
	const selectedLocationRef = useRef<TPickupLocation | null>(
		selectedLocation,
	);
	const initialZoomRef = useRef<number | null>(null);
	const isInitialLoadRef = useRef(true);
	const boundsListenerRef = useRef<google.maps.MapsEventListener | null>(
		null,
	);

	const [mapMarkers, setMapMarkers] = useState<MapMarker[]>([]);

	useEffect(() => {
		return () => {
			if (boundsListenerRef.current) {
				google.maps.event.removeListener(boundsListenerRef.current);
				boundsListenerRef.current = null;
			}
		};
	}, []);

	useEffect(() => {
		selectedLocationRef.current = selectedLocation;
	}, [selectedLocation]);

	useEffect(() => {
		if (!isLoaded) return;
		const markers = getMapMarkers(
			predefinedLocations,
			mapRef,
			setSelectedLocation,
			selectedLocationRef,
		);
		setMapMarkers(markers);
	}, [predefinedLocations, selectedLocation, isLoaded]);

	const getMapBounds = (
		map: google.maps.Map,
		predefinedLocations: PredefinedLocation[],
	) => {
		if (!window.google || !window.google.maps || !map) {
			return;
		}

		const validLocations = Array.isArray(predefinedLocations)
			? predefinedLocations.filter(isValidLocation)
			: [];

		if (validLocations.length === 0) {
			return;
		}

		const bounds = new window.google.maps.LatLngBounds();

		validLocations.forEach((location: PredefinedLocation) => {
			bounds.extend({ lat: location.latitude, lng: location.longitude });
		});

		if (isInitialLoadRef.current) {
			map.fitBounds(bounds.toJSON());
			boundsListenerRef.current = google.maps.event.addListenerOnce(
				map,
				'bounds_changed',
				() => {
					const zoom = map.getZoom() ?? 14;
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
			if (initialZoomRef.current) {
				map.setZoom(initialZoomRef.current);
				map.setCenter(bounds.getCenter());
			} else {
				map.fitBounds(bounds.toJSON());
			}
		}
	};

	useEffect(() => {
		if (!mapRef.current || hideMap) return;

		const centerOnSelection = () => {
			if (
				selectedLocation &&
				!selectedLocation.invalidLocation &&
				isValidLocation(selectedLocation) &&
				mapRef.current
			) {
				setMapCenter(
					mapRef.current,
					new google.maps.LatLng(
						selectedLocation.latitude,
						selectedLocation.longitude,
					),
				);
			}
		};

		const idleListener = google.maps.event.addListenerOnce(
			mapRef.current,
			'idle',
			centerOnSelection,
		);

		return () => {
			google.maps.event.removeListener(idleListener);
		};
	}, [hideMap, selectedLocation, mapRef]);

	useEffect(() => {
		if (!mapRef.current) {
			return;
		}

		if (
			selectedLocation &&
			!selectedLocation.invalidLocation &&
			isValidLocation(selectedLocation)
		) {
			setMapCenter(
				mapRef.current,
				new google.maps.LatLng(
					selectedLocation.latitude,
					selectedLocation.longitude,
				),
			);
		} else if (predefinedLocations?.length > 0) {
			getMapBounds(mapRef.current, predefinedLocations);
		}
	}, [selectedLocation, predefinedLocations]);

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

	const handleMapLoad = (map: google.maps.Map) => {
		mapRef.current = map;
		if (window.google && predefinedLocations?.length > 0) {
			const hasValidLocations =
				predefinedLocations?.some(isValidLocation);

			if (hasValidLocations && predefinedLocations?.length > 0) {
				getMapBounds(map, predefinedLocations);
			}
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
				containerId={PREDEFINED_PICKER_MAP_CONTAINER_ID}
				onMapLoad={handleMapLoad}
				markers={mapMarkers}
				markersContextMenu={[]}
				options={DEFAULT_MAP_OPTIONS}
			/>
		</Box>
	);
};

export default PredefinedLocationPicker;
