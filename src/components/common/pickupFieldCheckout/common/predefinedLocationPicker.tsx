import React, { useEffect, useRef } from 'react';
import type { PredefinedLocation } from 'src/types/booking';

import GoogleMap from '@headout/aer/src/molecules/GoogleMap';
import { Box, Icon } from '@headout/eevee';

import {
	DEFAULT_MAP_OPTIONS,
	EVENT,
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

import LocationInvalidFilled from 'Assets/svg/LocationInvalidFilled';
import LocationStarFilled from 'Assets/svg/LocationStarFilled';
import LocationTickFilled from 'Assets/svg/LocationTickFilled';

import { trackEvent } from 'Utils/analytics';
import { createNodeFromReactElement } from 'Utils/common/createNodeFromReactElement';
import { useGoogleMapsScript } from 'Utils/common/googleMapsScriptLoader';
import { isValidLocation, setMapCenter } from 'Utils/pickupFieldCheckoutScreen';

type MarkerRec = {
	marker: google.maps.marker.AdvancedMarkerElement;
	order: number;
};

type TooltipOverlayRec = {
	overlay: InstanceType<ReturnType<typeof createTooltipOverlay>>;
	order: number;
};

const BASE_TOOLTIP_Z = 100_000;

const createTooltipOverlay = () => {
	if (typeof window === 'undefined' || !window.google?.maps?.OverlayView) {
		throw new Error('Google Maps API not loaded');
	}

	return class TooltipOverlay extends google.maps.OverlayView {
		private position: google.maps.LatLng;
		private el: HTMLDivElement | null = null;
		private text: string = '';
		private z: number = BASE_TOOLTIP_Z;
		private offset: number = 46;

		constructor(position: google.maps.LatLng | google.maps.LatLngLiteral) {
			super();
			this.position =
				position instanceof google.maps.LatLng
					? position
					: new google.maps.LatLng(position);
		}

		setText(t: string) {
			this.text = t;
			if (this.el) this.el.textContent = t;
		}
		setZIndex(z: number) {
			this.z = z;
			if (this.el) this.el.style.zIndex = String(z);
		}
		setOffset(offset: number) {
			this.offset = offset;
			if (this.el) {
				this.el.style.transform = `translate(-50%, calc(-100% - ${offset}px))`;
			}
		}
		setPosition(pos: google.maps.LatLng | google.maps.LatLngLiteral) {
			this.position =
				pos instanceof google.maps.LatLng
					? pos
					: new google.maps.LatLng(pos);
			this.draw();
		}
		show() {
			if (this.el) {
				this.el.style.display = 'block';
				this.draw();
			}
		}
		hide() {
			if (this.el) this.el.style.display = 'none';
		}

		getElement() {
			return this.el;
		}

		onAdd() {
			const div = document.createElement('div');
			div.textContent = this.text || '';
			div.style.position = 'absolute';
			div.style.left = '50%';
			div.style.top = '50%';
			div.style.transform = `translate(-50%, calc(-100% - ${this.offset}px))`;
			div.style.display = 'none';
			div.style.zIndex = String(this.z);
			div.style.backgroundColor = 'white';
			div.style.borderRadius = '8px';
			div.style.padding = '4px 8px 6px 8px';
			div.style.fontSize = '12px';
			div.style.fontWeight = 'bold';
			div.style.boxShadow = '0px 2px 12px -2px #0000001F';
			div.style.pointerEvents = 'none';
			this.el = div;
			this.getPanes()!.floatPane.appendChild(div);

			this.draw();
		}

		draw() {
			if (!this.el) return;
			const proj = this.getProjection();
			if (!proj) return;
			const p = proj.fromLatLngToDivPixel(this.position);
			if (!p) return;

			this.el.style.position = 'absolute';
			this.el.style.left = `${p.x}px`;
			this.el.style.top = `${p.y}px`;
		}

		onRemove() {
			if (this.el && this.el.parentNode)
				this.el.parentNode.removeChild(this.el);
			this.el = null;
		}
	};
};

export const PredefinedLocationPicker = ({
	predefinedLocations,
}: TPredefinedLocationPickerProps) => {
	const {
		selectedLocation,
		setSelectedLocation,
		isMapView,
		locationDetailsWithDistances,
		setLocationDetailsWithDistances,
		searchQuery,
		invalidLocation,
	} = usePickupContext();
	const { isLoaded, error } = useGoogleMapsScript();

	const mapRef = useRef<google.maps.Map | null>(null);
	const selectedLocationRef = useRef<TPickupLocation | null>(
		selectedLocation,
	);
	const boundsListenerRef = useRef<google.maps.MapsEventListener | null>(
		null,
	);

	const markersRef = useRef<Record<string, MarkerRec>>({});
	const tooltipsRef = useRef<Record<string, TooltipOverlayRec>>({});
	const invalidLocationMarkerRef =
		useRef<google.maps.marker.AdvancedMarkerElement | null>(null);
	const invalidLocationDataRef = useRef<TPickupLocation | null>(null);

	const updateMarkerVisual = (
		marker: google.maps.marker.AdvancedMarkerElement,
		_location: PredefinedLocation,
		isSelected: boolean,
	) => {
		const customMarker = (
			<Box className={pickupMapMarkerStyles} data-selected={isSelected}>
				<RenderOneOf positionalConditions={[isSelected, !isSelected]}>
					<Icon svg={LocationTickFilled} height={54} width={54} />
					<Icon svg={LocationStarFilled} height={42} width={42} />
				</RenderOneOf>
			</Box>
		);
		marker.content = createNodeFromReactElement(customMarker);
	};

	const updateAllMarkers = (selectedLocationId: number | null) => {
		Object.entries(markersRef.current).forEach(([key, rec]) => {
			const { marker, order } = rec;
			const loc = predefinedLocations?.find(l => String(l.id) === key);
			if (loc && isValidLocation(loc)) {
				const isSelected = selectedLocationId === loc.id;
				updateMarkerVisual(marker, loc, isSelected);
			}
		});
	};

	const fitBoundsToAllMarkers = () => {
		if (!mapRef.current) return;

		const valid = Array.isArray(predefinedLocations)
			? predefinedLocations.filter(isValidLocation)
			: [];

		const bounds = new google.maps.LatLngBounds();

		// Add valid markers to bounds
		valid.forEach(l =>
			bounds.extend({ lat: l.latitude, lng: l.longitude }),
		);

		const invalidLocationToShow = invalidLocation ? invalidLocation : null;

		if (
			invalidLocationToShow &&
			invalidLocationToShow.latitude &&
			invalidLocationToShow.longitude
		) {
			bounds.extend({
				lat: invalidLocationToShow.latitude,
				lng: invalidLocationToShow.longitude,
			});
		}

		if (valid.length > 0) {
			// Always fit bounds to show all valid markers properly
			mapRef.current.fitBounds(bounds.toJSON());
		}
	};

	const createMarkersAndTooltips = () => {
		if (!mapRef.current || !isLoaded || !window.google?.maps) return;

		const valid = Array.isArray(predefinedLocations)
			? predefinedLocations.filter(isValidLocation)
			: [];
		if (valid.length === 0) return;

		Object.values(markersRef.current).forEach(
			({ marker }) => (marker.map = null),
		);
		Object.values(tooltipsRef.current).forEach(({ overlay }) =>
			overlay.setMap(null),
		);
		markersRef.current = {};
		tooltipsRef.current = {};

		valid.forEach((location: PredefinedLocation, idx: number) => {
			const key = String(location.id);
			const pos = { lat: location.latitude, lng: location.longitude };
			const isSelected = selectedLocation?.id === location.id;

			const customMarker = (
				<Box
					className={pickupMapMarkerStyles}
					data-selected={isSelected}
				>
					<RenderOneOf
						positionalConditions={[isSelected, !isSelected]}
					>
						<Icon svg={LocationTickFilled} height={54} width={54} />
						<Icon svg={LocationStarFilled} height={42} width={42} />
					</RenderOneOf>
				</Box>
			);
			const contentNode = createNodeFromReactElement(customMarker);

			const marker = new google.maps.marker.AdvancedMarkerElement({
				position: pos,
				title: location.displayName,
				content: contentNode,
			});

			if (mapRef.current && mapRef.current instanceof google.maps.Map) {
				marker.map = mapRef.current;
			}
			marker.zIndex = 0;

			marker.addListener('click', () => {
				const current = selectedLocationRef.current;
				if (current?.id === location.id) {
					trackEvent({
						eventName: EVENT.NAME.SMART_PICKUPS_LOCATION_DESELECTED,
						[EVENT.PROPERTY.TYPE]: EVENT.TYPE.PREDEFINED,
						[EVENT.PROPERTY.SOURCE]: EVENT.SOURCE.MAP,
						[EVENT.PROPERTY.VIEW]: EVENT.VIEW.MAP_VIEW,
						[EVENT.PROPERTY.VALIDITY]:
							EVENT.LOCATION_VALIDITY.VALID,
						[EVENT.PROPERTY.LOCATION]: selectedLocation,
					});
					setSelectedLocation(null);
					selectedLocationRef.current = null;
					updateAllMarkers(null);
					return;
				}
				const newLoc = {
					...location,
					source: LOCATION_SOURCE.PREDEFINED,
				};
				setSelectedLocation(newLoc);
				trackEvent({
					eventName: EVENT.NAME.SMART_PICKUPS_LOCATION_SELECTED,
					[EVENT.PROPERTY.TYPE]: EVENT.TYPE.PREDEFINED,
					[EVENT.PROPERTY.SOURCE]: EVENT.SOURCE.MAP,
					[EVENT.PROPERTY.VIEW]: EVENT.VIEW.MAP_VIEW,
					[EVENT.PROPERTY.VALIDITY]: EVENT.LOCATION_VALIDITY.VALID,
					[EVENT.PROPERTY.LOCATION]: newLoc,
				});
				selectedLocationRef.current = newLoc;
				updateAllMarkers(location.id);

				if (mapRef.current) {
					setMapCenter(
						mapRef.current,
						new google.maps.LatLng(
							location.latitude,
							location.longitude,
						),
					);
				}
			});

			const TooltipOverlay = createTooltipOverlay();
			const overlay = new TooltipOverlay(pos);
			overlay.setText('');
			overlay.setZIndex(BASE_TOOLTIP_Z + idx);
			overlay.hide();

			overlay.setMap(mapRef.current);

			markersRef.current[key] = { marker, order: idx };
			tooltipsRef.current[key] = { overlay, order: idx };
		});

		fitBoundsToAllMarkers();
	};

	const showTooltipsWithDistances = () => {
		Object.values(tooltipsRef.current).forEach(({ overlay }) =>
			overlay.hide(),
		);

		if (
			!locationDetailsWithDistances ||
			locationDetailsWithDistances.length === 0
		) {
			// Clear all tooltips when there are no location details with distances
			clearAllTooltips();
			return;
		}

		Object.entries(tooltipsRef.current).forEach(([_key, rec]) => {
			const { overlay, order } = rec;
			const location = locationDetailsWithDistances?.find(
				l => String(l.id) === _key,
			) as TPickupLocation;

			if (location && location.distance) {
				const distanceText = location.distance;
				overlay.setText(distanceText);
				overlay.setZIndex(BASE_TOOLTIP_Z + order);

				const isSelected = selectedLocation?.id === location.id;
				overlay.setOffset(isSelected ? 58 : 46);

				const checkAndShow = () => {
					if (overlay.getElement()) {
						overlay.show();
					} else {
						setTimeout(checkAndShow, 10);
					}
				};

				checkAndShow();
			}
		});
	};

	const addInvalidLocationMarker = () => {
		const invalidLocation = selectedLocation?.invalidLocation
			? selectedLocation
			: invalidLocationDataRef.current;

		if (!invalidLocation || !mapRef.current) {
			if (invalidLocationMarkerRef.current) {
				invalidLocationMarkerRef.current.map = null;
				invalidLocationMarkerRef.current = null;
			}
			invalidLocationDataRef.current = null;
			return;
		}

		const isNewInvalidLocation =
			selectedLocation?.invalidLocation &&
			!invalidLocationDataRef.current;

		if (selectedLocation?.invalidLocation) {
			invalidLocationDataRef.current = selectedLocation;
		}

		if (invalidLocationMarkerRef.current) {
			invalidLocationMarkerRef.current.map = null;
		}

		const invalidMarker = (
			<Icon svg={LocationInvalidFilled} height={54} width={54} />
		);
		const invalidContentNode = createNodeFromReactElement(invalidMarker);

		invalidLocationMarkerRef.current =
			new google.maps.marker.AdvancedMarkerElement({
				position: {
					lat: invalidLocation.latitude,
					lng: invalidLocation.longitude,
				},
				content: invalidContentNode,
				zIndex: BASE_TOOLTIP_Z + 10000,
			});

		if (mapRef.current && mapRef.current instanceof google.maps.Map) {
			invalidLocationMarkerRef.current.map = mapRef.current;
		}

		if (isNewInvalidLocation) {
			setTimeout(() => {
				fitBoundsToAllMarkers();
			}, 0);
		}
	};

	const clearAllTooltips = () => {
		Object.values(tooltipsRef.current).forEach(({ overlay }) => {
			overlay.hide();
		});
	};

	const clearInvalidLocationMarker = () => {
		const hadInvalidMarker = invalidLocationMarkerRef.current !== null;

		if (invalidLocationMarkerRef.current) {
			invalidLocationMarkerRef.current.map = null;
			invalidLocationMarkerRef.current = null;
		}
		invalidLocationDataRef.current = null;
		setLocationDetailsWithDistances([]);

		// Explicitly hide all tooltips when clearing invalid location
		clearAllTooltips();

		if (hadInvalidMarker && mapRef.current) {
			setTimeout(() => {
				// If there's a selected location, center on it instead of fitting bounds to all markers
				if (
					selectedLocation &&
					!selectedLocation.invalidLocation &&
					isValidLocation(selectedLocation)
				) {
					setMapCenter(
						mapRef.current!,
						new google.maps.LatLng(
							selectedLocation.latitude,
							selectedLocation.longitude,
						),
					);
				} else {
					fitBoundsToAllMarkers();
				}
			}, 0);
		}
	};

	useEffect(() => {
		if (mapRef.current && isLoaded) {
			createMarkersAndTooltips();
		}
	}, [mapRef.current, isLoaded, predefinedLocations, selectedLocation]);

	useEffect(() => {
		if (invalidLocation) {
			showTooltipsWithDistances();
			addInvalidLocationMarker();
		} else {
			fitBoundsToAllMarkers();
		}
	}, [
		selectedLocation,
		invalidLocation,
		locationDetailsWithDistances,
		isMapView,
	]);

	useEffect(() => {
		if (!mapRef.current || !isLoaded) return;

		Object.entries(markersRef.current).forEach(([key, rec]) => {
			const { marker, order } = rec;
			const loc = predefinedLocations?.find(l => String(l.id) === key);
			const isSel = selectedLocationRef.current?.id === (loc?.id ?? null);

			if (loc && isValidLocation(loc)) {
				const customMarker = (
					<Box
						className={pickupMapMarkerStyles}
						data-selected={isSel}
					>
						<RenderOneOf positionalConditions={[isSel, !isSel]}>
							<Icon
								svg={LocationTickFilled}
								height={54}
								width={54}
							/>
							<Icon
								svg={LocationStarFilled}
								height={42}
								width={42}
							/>
						</RenderOneOf>
					</Box>
				);
				marker.content = createNodeFromReactElement(customMarker);

				tooltipsRef.current[key]?.overlay.setZIndex(
					BASE_TOOLTIP_Z + order,
				);
			}
		});
	}, [selectedLocation, predefinedLocations, isLoaded]);

	useEffect(() => {
		return () => {
			if (boundsListenerRef.current) {
				google.maps.event.removeListener(boundsListenerRef.current);
				boundsListenerRef.current = null;
			}
			Object.values(markersRef.current).forEach(
				({ marker }) => (marker.map = null),
			);
			Object.values(tooltipsRef.current).forEach(({ overlay }) =>
				overlay.setMap(null),
			);
			markersRef.current = {};
			tooltipsRef.current = {};
			clearInvalidLocationMarker();
		};
	}, []);

	useEffect(() => {
		selectedLocationRef.current = selectedLocation;
		if (selectedLocation) {
			updateAllMarkers(selectedLocation.id);
			// If we're in map view, handle the selected location appropriately
			if (isMapView && mapRef.current) {
				if (
					!selectedLocation.invalidLocation &&
					isValidLocation(selectedLocation)
				) {
					// Valid location: center and zoom in
					setMapCenter(
						mapRef.current,
						new google.maps.LatLng(
							selectedLocation.latitude,
							selectedLocation.longitude,
						),
					);
				} else if (selectedLocation.invalidLocation) {
					// Invalid location: fit bounds to show all markers including the invalid one
					fitBoundsToAllMarkers();
				}
			}
		} else {
			updateAllMarkers(null);
			if (
				!invalidLocationDataRef.current &&
				mapRef.current &&
				predefinedLocations?.length > 0
			) {
				setTimeout(() => {
					fitBoundsToAllMarkers();
				}, 0);
			}
		}
	}, [selectedLocation, isMapView]);

	useEffect(() => {
		if (!invalidLocation) {
			clearInvalidLocationMarker();
		}
	}, [invalidLocation]);

	// Clear tooltips when search query is cleared
	useEffect(() => {
		if (searchQuery.trim().length === 0) {
			clearAllTooltips();
		}
	}, [searchQuery]);

	useEffect(() => {
		if (!mapRef.current || !isMapView) return;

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
			} else if (selectedLocation?.invalidLocation) {
				fitBoundsToAllMarkers();
			} else if (predefinedLocations?.length > 0) {
				// Only fit bounds to all markers if we don't have a selected location
				// This prevents zooming out when switching to map view with a valid selection
				if (!selectedLocation) {
					fitBoundsToAllMarkers();
				}
			}
		};

		const idleListener = google.maps.event.addListenerOnce(
			mapRef.current,
			'idle',
			centerOnSelection,
		);
		return () => google.maps.event.removeListener(idleListener);
	}, [isMapView, selectedLocation, mapRef]);

	if (error || !isLoaded) return null;

	const handleTouchStart = (e: React.TouchEvent) => e.stopPropagation();
	const handleTouchMove = (e: React.TouchEvent) => e.stopPropagation();
	const handleTouchEnd = (e: React.TouchEvent) => e.stopPropagation();

	const handleMapLoad = (map: google.maps.Map) => {
		mapRef.current = map;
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
				options={DEFAULT_MAP_OPTIONS}
			/>
		</Box>
	);
};

export default PredefinedLocationPicker;
