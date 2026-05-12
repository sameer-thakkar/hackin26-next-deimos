import { useCallback, useEffect, useState } from 'react';
import type { PredefinedLocation } from 'src/types/booking';

import { Box } from '@headout/eevee';

import Conditional from 'Components/common/conditional';
import PickupSearchResultItem from 'Components/common/pickupFieldCheckout/common/searchResultItem';
import {
	EVENT,
	LOCATION_SOURCE,
	PLACE_FIELDS,
} from 'Components/common/pickupFieldCheckout/constants';
import { usePickupContext } from 'Components/common/pickupFieldCheckout/contexts/pickupContext';
import {
	pickupResultsListMobileStyles,
	pickupResultsListStyles,
} from 'Components/common/pickupFieldCheckout/styles';
import type {
	TPickupLocation,
	TPickupSearchResultProps,
} from 'Components/common/pickupFieldCheckout/types';

import { trackEvent } from 'Utils/analytics';
import {
	isAreaLocationPickup,
	isPointInPolygon,
	isPointInPolygons,
	isPredefinedLocationPickup,
	parseDistanceToMeters,
	setIsMapViewUtil,
} from 'Utils/pickupFieldCheckoutScreen';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import PickupSearchResultItemSkeletonLoader from './searchResultItemSkeletonLoader';

const PickupSearchResult = ({
	predictions,
	setSessionToken,
	isMobile = false,
	searchQuery,
	showPickupAvailable,
	setShowPickupAvailable,
	isLoadingPredictions = false,
	isHeaderVisible = false,
	setSearchQuery,
}: TPickupSearchResultProps) => {
	const intl = useIntlAdapter();
	const {
		pickupLocationField,
		showPredictions,
		setShowPredictions,
		setIsMapView,
		wasMapView,
		isMapView,
		isInitialModalOpen,
		selectedLocation,
		setSelectedLocation,
		setIsInitialModalOpen,
		setLocationDetailsWithDistances,
		locationDetailsWithDistances,
		setIsSearching,
		invalidLocation,
		setInvalidLocation,
	} = usePickupContext();
	const [activeItem, setActiveItem] = useState<string | null>(null);
	const [fetchingDistanceMatrix, setFetchingDistanceMatrix] = useState(false);
	const [locationDetails, setLocationDetails] = useState<TPickupLocation[]>(
		pickupLocationField?.locationConfig?.predefinedLocations ?? [],
	);
	const [hasSearched, setHasSearched] = useState(false);

	const resetLocationDetails = useCallback(() => {
		setLocationDetails(
			pickupLocationField?.locationConfig?.predefinedLocations ?? [],
		);
	}, [pickupLocationField?.locationConfig?.predefinedLocations]);

	useEffect(() => {
		if (searchQuery.trim().length > 0) {
			setHasSearched(true);
		}
	}, [searchQuery]);

	useEffect(() => {
		if (!isMapView && isInitialModalOpen) {
			setHasSearched(false);
		}
	}, [isMapView, isInitialModalOpen]);

	useEffect(() => {
		if (!invalidLocation) {
			resetLocationDetails();
		}
	}, [invalidLocation]);

	useEffect(() => {
		if (!isMapView && locationDetailsWithDistances.length > 0) {
			setLocationDetails(locationDetailsWithDistances);
		}
	}, [isMapView, locationDetailsWithDistances]);

	const handleHoldStart = useCallback((id: string) => {
		setActiveItem(id);
	}, []);

	const handleHoldEnd = useCallback(() => {
		setActiveItem(null);
	}, []);

	const fetchRouteMatrix = useCallback(
		async (place: google.maps.places.Place) => {
			if (!place.location) {
				return;
			}

			const originWaypoint = {
				waypoint: {
					location: {
						latLng: {
							latitude: place.location.lat(),
							longitude: place.location.lng(),
						},
					},
				},
			};

			const destinationWaypoints = locationDetails.map(
				(loc: TPickupLocation) => ({
					waypoint: {
						location: {
							latLng: {
								latitude: loc.latitude,
								longitude: loc.longitude,
							},
						},
					},
				}),
			);

			const requestBody = {
				origins: [originWaypoint],
				destinations: destinationWaypoints,
				travelMode: 'DRIVE',
			};

			const url = `https://routes.googleapis.com/distanceMatrix/v2:computeRouteMatrix?key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}`;

			try {
				setFetchingDistanceMatrix(true);
				setShowPickupAvailable(false);
				const resp = await fetch(url, {
					method: 'POST',
					headers: {
						'Content-Type': 'application/json',
						'X-Goog-FieldMask': '*',
					},
					body: JSON.stringify(requestBody),
				});

				if (!resp.ok) {
					return;
				}

				const json = await resp.json();

				if (!json || json.length === 0) {
					return;
				}

				const updatedLocationDetails: TPickupLocation[] =
					locationDetails.map(
						(loc: PredefinedLocation, idx: number) => {
							const routeResult = json.find(
								(result: any) =>
									result.destinationIndex === idx,
							);
							let distanceText: string | undefined =
								routeResult?.localizedValues?.distance?.text;
							const distanceMeters: number | undefined =
								routeResult?.distanceMeters;

							const derivedMeters =
								distanceMeters !== undefined &&
								distanceMeters !== null
									? distanceMeters
									: parseDistanceToMeters(distanceText);

							if (distanceText) {
								distanceText = intl.formatMessage(
									'PICKUP_FIELD_CHECKOUT.PICKUP_SEARCH_RESULT.DISTANCE_TEXT',
									distanceText,
								);
							}

							return {
								...loc,
								distance: distanceText,
								distanceMeters: derivedMeters,
							};
						},
					);
				setLocationDetails(updatedLocationDetails);
				setLocationDetailsWithDistances(updatedLocationDetails);
				setFetchingDistanceMatrix(false);
			} catch (e) {
				setFetchingDistanceMatrix(false);
				setShowPickupAvailable(true);
				return;
			}
		},
		[intl, locationDetails],
	);

	const handleSearchResultClick = async (
		prediction: google.maps.places.AutocompleteSuggestion,
	) => {
		trackEvent({
			eventName: EVENT.NAME.SMART_PICKUPS_SEARCH_RESULT_CLICKED,
			[EVENT.PROPERTY.TYPE]: isPredefinedLocationPickup(
				pickupLocationField,
			)
				? EVENT.TYPE.PREDEFINED
				: EVENT.TYPE.AREA,
			[EVENT.PROPERTY.SOURCE]: EVENT.SOURCE.SEARCH_PREDICTION,
			[EVENT.PROPERTY.VIEW]: wasMapView
				? EVENT.VIEW.MAP_VIEW
				: EVENT.VIEW.LIST_VIEW,
		});

		const place = prediction.placePrediction?.toPlace();

		if (
			selectedLocation?.source === LOCATION_SOURCE.PREDICTION &&
			place &&
			selectedLocation?.placeId === place.id
		) {
			setSelectedLocation(null);
			setIsSearching(false);
			return;
		}

		await place?.fetchFields({
			fields: [
				PLACE_FIELDS.LOCATION,
				PLACE_FIELDS.DISPLAY_NAME,
				PLACE_FIELDS.FORMATTED_ADDRESS,
			],
		});

		setSessionToken(null);
		setIsSearching(false);
		if (isPredefinedLocationPickup(pickupLocationField)) {
			setShowPredictions(false);
		}
		if (
			isPredefinedLocationPickup(pickupLocationField) &&
			place &&
			place.location
		) {
			fetchRouteMatrix(place);
		}
		const boundaries =
			pickupLocationField?.locationConfig?.boundaries ?? [];
		const latLng = place?.location;
		const boundary = boundaries.find(boundary =>
			isPointInPolygon(latLng, boundary),
		);
		const timingConfig = boundary?.timingConfig;
		const note = boundary?.note;
		const locationDetails = place?.location
			? {
					id: 0,
					placeId: place.id,
					displayName: place.displayName || '',
					address: place.formattedAddress || '',
					latitude: place.location.lat(),
					longitude: place.location.lng(),
					invalidLocation: !isPointInPolygons(
						place.location,
						boundaries,
					),
					timingConfig,
					note,
					source: LOCATION_SOURCE.PREDICTION,
			  }
			: null;

		setIsSearching(false);
		if (
			isPredefinedLocationPickup(pickupLocationField) ||
			locationDetails?.invalidLocation
		) {
			setSearchQuery(locationDetails?.displayName ?? '');
		} else {
			setSearchQuery('');
		}

		if (locationDetails?.invalidLocation) {
			setInvalidLocation(locationDetails);
		}

		const shouldSwitchToMapView =
			isAreaLocationPickup(pickupLocationField) ||
			(isMobile && wasMapView);

		if (shouldSwitchToMapView) {
			setIsMapViewUtil(pickupLocationField, true, setIsMapView);
		}

		const isInvalid =
			isAreaLocationPickup(pickupLocationField) && place?.location
				? !isPointInPolygons(place.location, boundaries)
				: true;
		const resultType =
			isPredefinedLocationPickup(pickupLocationField) || isInvalid
				? 'Invalid'
				: 'Valid';

		trackEvent({
			eventName: EVENT.NAME.SMART_PICKUPS_LOCATION_SELECTED,
			[EVENT.PROPERTY.TYPE]: isPredefinedLocationPickup(
				pickupLocationField,
			)
				? EVENT.TYPE.PREDEFINED
				: EVENT.TYPE.AREA,
			[EVENT.PROPERTY.SOURCE]: EVENT.SOURCE.SEARCH_PREDICTION,
			[EVENT.PROPERTY.VIEW]: wasMapView
				? EVENT.VIEW.MAP_VIEW
				: EVENT.VIEW.LIST_VIEW,
			[EVENT.PROPERTY.VALIDITY]: resultType,
			[EVENT.PROPERTY.LOCATION]: locationDetails,
		});

		setSelectedLocation(locationDetails);
	};

	const handlePredefinedLocationClick = (location: TPickupLocation) => {
		if (
			selectedLocation?.source === LOCATION_SOURCE.PREDEFINED &&
			selectedLocation?.id === location.id
		) {
			trackEvent({
				eventName: EVENT.NAME.SMART_PICKUPS_LOCATION_DESELECTED,
				[EVENT.PROPERTY.TYPE]: isPredefinedLocationPickup(
					pickupLocationField,
				)
					? EVENT.TYPE.PREDEFINED
					: EVENT.TYPE.AREA,
				[EVENT.PROPERTY.SOURCE]: EVENT.SOURCE.SEARCH_PREDEFINED,
				[EVENT.PROPERTY.VIEW]: wasMapView
					? EVENT.VIEW.MAP_VIEW
					: EVENT.VIEW.LIST_VIEW,
				[EVENT.PROPERTY.LOCATION]: selectedLocation,
			});
			setSelectedLocation(null);
			setIsSearching(false);
			return;
		}
		setSelectedLocation({
			...location,
			source: LOCATION_SOURCE.PREDEFINED,
		});

		trackEvent({
			eventName: EVENT.NAME.SMART_PICKUPS_SEARCH_RESULT_CLICKED,
			[EVENT.PROPERTY.TYPE]: isPredefinedLocationPickup(
				pickupLocationField,
			)
				? EVENT.TYPE.PREDEFINED
				: EVENT.TYPE.AREA,
			[EVENT.PROPERTY.SOURCE]: EVENT.SOURCE.SEARCH_PREDEFINED,
			[EVENT.PROPERTY.VIEW]: wasMapView
				? EVENT.VIEW.MAP_VIEW
				: EVENT.VIEW.LIST_VIEW,
		});
		trackEvent({
			eventName: EVENT.NAME.SMART_PICKUPS_LOCATION_SELECTED,
			[EVENT.PROPERTY.TYPE]: isPredefinedLocationPickup(
				pickupLocationField,
			)
				? EVENT.TYPE.PREDEFINED
				: EVENT.TYPE.AREA,
			[EVENT.PROPERTY.SOURCE]: EVENT.SOURCE.SEARCH_PREDEFINED,
			[EVENT.PROPERTY.VIEW]: wasMapView
				? EVENT.VIEW.MAP_VIEW
				: EVENT.VIEW.LIST_VIEW,
			[EVENT.PROPERTY.VALIDITY]: EVENT.LOCATION_VALIDITY.VALID,
			[EVENT.PROPERTY.LOCATION]: location,
		});

		if (!invalidLocation) {
			setSearchQuery('');
		}
		setIsSearching(false);
		if (isMobile && wasMapView) {
			setIsMapViewUtil(pickupLocationField, true, setIsMapView);
		}
	};

	const filteredLocations = (query: string, locations: TPickupLocation[]) => {
		if (!showPredictions) {
			return locations;
		}

		return locations?.filter(location => {
			const { displayName, address } = location;
			const formattedAddress = displayName + ', ' + address;
			return formattedAddress
				.toLowerCase()
				.includes(query.trim().toLowerCase());
		});
	};

	const renderPredictions = (
		predictions: google.maps.places.AutocompleteSuggestion[],
	) => {
		if (isLoadingPredictions && searchQuery.trim().length > 0) {
			return Array.from({ length: 3 }, (_, index) => (
				<PickupSearchResultItemSkeletonLoader
					key={`skeleton-${index}`}
				/>
			));
		}

		return predictions?.map(prediction => {
			const {
				mainText = '',
				secondaryText = '',
				placeId = '',
			} = prediction.placePrediction ?? {};

			return (
				<PickupSearchResultItem
					key={placeId}
					id={placeId}
					mainText={mainText ? String(mainText) : ''}
					secondaryText={secondaryText ? String(secondaryText) : ''}
					onClick={() => handleSearchResultClick(prediction)}
					isMobile={isMobile}
					activeItem={activeItem}
					handleHoldStart={handleHoldStart}
					handleHoldEnd={handleHoldEnd}
					isPredefinedLocation={false}
					searchQuery={searchQuery}
					selected={
						selectedLocation?.source ===
							LOCATION_SOURCE.PREDICTION &&
						selectedLocation?.placeId === placeId
					}
				/>
			);
		});
	};

	const renderPredefinedLocations = (
		predefinedLocations: TPickupLocation[],
	) => {
		let clonedPredefinedLocations = [...predefinedLocations];

		clonedPredefinedLocations.sort((a, b) => {
			const aHas =
				a.distanceMeters !== undefined && a.distanceMeters !== null;
			const bHas =
				b.distanceMeters !== undefined && b.distanceMeters !== null;
			if (aHas && bHas) {
				return (
					(a.distanceMeters as number) - (b.distanceMeters as number)
				);
			}
			if (aHas && !bHas) return -1;
			if (!aHas && bHas) return 1;
			return 0;
		});

		return clonedPredefinedLocations
			?.filter(Boolean)
			.map((location: TPickupLocation) => {
				const {
					address = '',
					displayName = '',
					id,
					distance = '',
				} = location;

				return (
					<PickupSearchResultItem
						key={id}
						id={id.toString()}
						mainText={displayName}
						secondaryText={address}
						onClick={() => {
							handlePredefinedLocationClick(location);
						}}
						isMobile={isMobile}
						activeItem={activeItem}
						handleHoldStart={handleHoldStart}
						handleHoldEnd={handleHoldEnd}
						showPickupAvailable={showPickupAvailable}
						selected={
							selectedLocation?.source ===
								LOCATION_SOURCE.PREDEFINED &&
							selectedLocation?.id === id
						}
						distance={distance}
						fetchingDistanceMatrix={fetchingDistanceMatrix}
						isPredefinedLocation={true}
						searchQuery={searchQuery}
						shouldAnimate={!isMapView && !hasSearched}
						isInitialModalOpen={isInitialModalOpen}
						setIsInitialModalOpen={setIsInitialModalOpen}
					/>
				);
			});
	};

	return (
		<Box
			className={
				isMobile
					? pickupResultsListMobileStyles
					: pickupResultsListStyles
			}
			data-header-visible={isHeaderVisible}
		>
			{renderPredefinedLocations(
				filteredLocations(searchQuery, locationDetails),
			)}
			<Conditional if={showPredictions}>
				{renderPredictions(predictions)}
			</Conditional>
		</Box>
	);
};

export default PickupSearchResult;
