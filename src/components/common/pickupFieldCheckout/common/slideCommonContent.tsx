import { useEffect, useMemo, useState } from 'react';

import { strings } from '@headout/aqua';
import { Banner, Box, Icon, Text } from '@headout/eevee';
import MenuIcon from '@headout/onix/web/ui/stroke/miscellaneous/Menu';

import Conditional from 'Components/common/conditional';
import ConfirmLocationContent from 'Components/common/pickupFieldCheckout/common/confirmLocationContent';
import MapContainer from 'Components/common/pickupFieldCheckout/common/mapContainer';
import SearchContainer from 'Components/common/pickupFieldCheckout/common/searchContainer';
import SearchInput from 'Components/common/pickupFieldCheckout/common/searchInput';
import ViewOnMapCTA from 'Components/common/pickupFieldCheckout/common/viewOnMapCTA';
import { EVENT,LOCATION_SOURCE  } from 'Components/common/pickupFieldCheckout/constants';
import { usePickupContext } from 'Components/common/pickupFieldCheckout/contexts/pickupContext';
import {
	pickupCommonContentHeaderContainerStyles,
	pickupConfirmLocationContainerAnimatedStyles,
	pickupConfirmLocationHeaderBannerStyles,
	pickupSlideContentMobileStyles,
	pickupSlideContentStyles,
	pickupViewListPanelContainerStyles,
} from 'Components/common/pickupFieldCheckout/styles';
import type { TPickupCommonContentProps } from 'Components/common/pickupFieldCheckout/types';

import useGooglePlaceAutocomplete from 'Hooks/smartPickup/useGooglePlaceAutocomplete';
import useSessionToken from 'Hooks/smartPickup/useSessionToken';
import { trackEvent } from 'Utils/analytics';
import { useGoogleMapsScript } from 'Utils/common/googleMapsScriptLoader';
import { sendCoralogixLog } from 'Utils/coralogix/log';
import {
	getCountryCodeFromAreaBoundaries,
	getCountryCodeFromPredefinedLocation,
	isAreaLocationPickup,
	isPredefinedLocationPickup,
	setIsMapViewUtil,
} from 'Utils/pickupFieldCheckoutScreen';

const SlideCommonContent = ({
	isMobile = false,
	onSetUserDetails,
	onSetTourUserDetails,
}: TPickupCommonContentProps) => {
	const {
		selectedLocation,
		isMapView,
		pickupLocationField,
		searchQuery,
		showPredictions,
		searchInputRef,
		setSearchQuery,
		setShowPredictions,
		setSelectedLocation,
		setIsMapView,
		setWasMapView,
		isLoadingLocation,
		isSearching,
		setIsSearching,
		invalidLocation,
		setInvalidLocation,
		wasMapView,
	} = usePickupContext();
	const [showPickupAvailable, setShowPickupAvailable] = useState(true);
	const [isSearchInputFocused, setIsSearchInputFocused] = useState(false);
	const { isLoaded } = useGoogleMapsScript();
	const [targetCountryCode, setTargetCountryCode] = useState<string | null>(
		null,
	);
	const [sessionToken, setSessionToken] = useSessionToken(
		isLoaded,
		isSearchInputFocused,
	);
	const regionCodes = useMemo(
		() => (targetCountryCode ? [targetCountryCode] : undefined),
		[targetCountryCode],
	);

	const { predictions, setPredictions, isLoading } =
		useGooglePlaceAutocomplete(
			searchQuery,
			sessionToken,
			isLoaded,
			showPredictions,
			isSearching,
			regionCodes,
			300,
		);

	useEffect(() => {
		if (!isLoaded || !pickupLocationField?.locationConfig) {
			return;
		}

		const detectCountry = async () => {
			try {
				if (
					isAreaLocationPickup(pickupLocationField) &&
					pickupLocationField?.locationConfig?.boundaries?.length
				) {
					const countryCode = await getCountryCodeFromAreaBoundaries(
						pickupLocationField.locationConfig.boundaries,
					);
					setTargetCountryCode(countryCode);
				} else if (
					isPredefinedLocationPickup(pickupLocationField) &&
					pickupLocationField?.locationConfig?.predefinedLocations
						?.length
				) {
					const countryCode =
						await getCountryCodeFromPredefinedLocation(
							pickupLocationField.locationConfig
								.predefinedLocations,
						);
					setTargetCountryCode(countryCode);
				}
			} catch (error) {
				sendCoralogixLog({
					title: 'Error detecting country code',
					severity: 'ERROR',
					metaData: {
						error,
					},
				});
			}
		};
		detectCountry();
	}, [pickupLocationField, isLoaded]);

	// Simple boolean state for showing/hiding confirmation popup
	const [showConfirmation, setShowConfirmation] = useState(false);

	// Prevent scroll and gesture events from propagating to parent SwipeSheet
	const handleContentScroll = (e: React.UIEvent<HTMLDivElement>) => {
		e.stopPropagation();
	};

	const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
		e.stopPropagation();
	};

	const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
		e.stopPropagation();
	};

	const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
		e.stopPropagation();
	};

	const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
		e.stopPropagation();
	};

	useEffect(() => {
		if (selectedLocation || isLoadingLocation) {
			setShowPredictions(false);
			setShowConfirmation(true);
		} else {
			setShowConfirmation(false);
		}
	}, [selectedLocation, isLoadingLocation]);

	const handleSearchQueryChange = (value: string) => {
		setSearchQuery(value);
		setShowPredictions(true);
		setShowPickupAvailable(true);
		setInvalidLocation(null);
		if (selectedLocation?.source === LOCATION_SOURCE.PREDICTION) {
			setSelectedLocation(null);
		}
		if (value.trim().length > 0) {
			setIsSearching(true);
			// Switch to list view when user starts typing in mobile
			if (isMobile) {
				setIsMapViewUtil(pickupLocationField, false, setIsMapView);
			}
		} else {
			setIsSearching(false);
			if (isMobile && wasMapView) {
				setIsMapViewUtil(pickupLocationField, true, setIsMapView);
			}
		}
	};

	const handleOnFocus = () => {
		trackEvent({
			eventName: EVENT.NAME.SMART_PICKUPS_SEARCH_INITIATED,
			type: isPredefinedLocationPickup(pickupLocationField)
				? EVENT.TYPE.PREDEFINED
				: EVENT.TYPE.AREA,
			view: wasMapView ? EVENT.VIEW.MAP_VIEW : EVENT.VIEW.LIST_VIEW,
		});
		setIsSearchInputFocused(true);
	};

	const handleOnBlur = () => {
		setIsSearchInputFocused(false);
		// Close dropdown when input loses focus
		setIsSearching(false);
	};

	useEffect(() => {
		if (searchQuery.trim().length === 0) {
			setPredictions([]);
		}
	}, [searchQuery]);

	useEffect(() => {
		if (!isMapView) {
			trackEvent({
				eventName: EVENT.NAME.SMART_PICKUPS_LIST_VIEW_PAGE_VIEWED,
			});
			return;
		}
		if (isPredefinedLocationPickup(pickupLocationField)) {
			trackEvent({ eventName: EVENT.NAME.SMART_PICKUPS_MAP_PAGE_VIEWED });
		}
	}, [isMapView]);

	return (
		<Box
			className={
				isMobile
					? pickupSlideContentMobileStyles
					: pickupSlideContentStyles
			}
			onScroll={handleContentScroll}
			onTouchStart={handleTouchStart}
			onTouchMove={handleTouchMove}
			onMouseDown={handleMouseDown}
			onMouseMove={handleMouseMove}
		>
			<Box
				className={pickupCommonContentHeaderContainerStyles({
					isMapView,
				})}
			>
				<SearchInput
					handleSearchQueryChange={handleSearchQueryChange}
					searchQuery={searchQuery}
					setSearchQuery={setSearchQuery}
					setShowPickupAvailable={setShowPickupAvailable}
					handleOnFocus={handleOnFocus}
					handleOnBlur={handleOnBlur}
					predictions={predictions}
					isLoadingPredictions={isLoading}
					setSessionToken={setSessionToken}
					isMobile={isMobile}
					showPickupAvailable={showPickupAvailable}
					inputRef={searchInputRef}
				/>
				<Conditional
					if={
						invalidLocation !== null &&
						isPredefinedLocationPickup(pickupLocationField)
					}
				>
					<Banner
						icon={false}
						content={
							<Text
								textStyle='para.regular'
								color='core.warningred.600'
							>
								{isAreaLocationPickup(pickupLocationField)
									? strings.PICKUP_FIELD_CHECKOUT
											.PICKUP_CONFIRM_LOCATION_POPUP
											.BANNER_TEXT.INVALID_LOCATION_AREA
									: strings.PICKUP_FIELD_CHECKOUT
											.PICKUP_CONFIRM_LOCATION_POPUP
											.BANNER_TEXT.INVALID_LOCATION}
							</Text>
						}
						size='small'
						variant='error'
						isRounded={false}
						className={pickupConfirmLocationHeaderBannerStyles({
							isMobile,
						})}
					/>
				</Conditional>
				<Conditional
					if={
						isMapView &&
						isPredefinedLocationPickup(pickupLocationField)
					}
				>
					<Box
						className={pickupViewListPanelContainerStyles({
							isMobile,
						})}
					>
						<ViewOnMapCTA
							onClick={() => {
								setIsMapViewUtil(
									pickupLocationField,
									false,
									setIsMapView,
									setWasMapView,
								);
								if (!invalidLocation) {
									setSearchQuery('');
								}

								trackEvent({
									eventName:
										EVENT.NAME
											.SMART_PICKUPS_VIEW_LIST_CLICKED,
									type: isAreaLocationPickup(
										pickupLocationField,
									)
										? EVENT.TYPE.AREA
										: EVENT.TYPE.PREDEFINED,
									source: EVENT.SOURCE.MAP,
									location: invalidLocation,
								});
							}}
							iconLeft={
								<Icon svg={MenuIcon} height={16} width={16} />
							}
							text={strings.PICKUP_FIELD_CHECKOUT.VIEW_LIST}
						/>
						<Conditional
							if={isPredefinedLocationPickup(pickupLocationField)}
						>
							<Text
								textStyle='ui.label.regular'
								color='core.grey800'
							>
								{strings.formatString(
									strings.PICKUP_FIELD_CHECKOUT
										.SEARCH_CONTAINER.PREDEFINED_LOCATIONS,
									pickupLocationField?.locationConfig
										?.predefinedLocations?.length ?? 0,
								)}
							</Text>
						</Conditional>
					</Box>
				</Conditional>
			</Box>
			<SearchContainer
				isMobile={isMobile}
				predictions={predictions}
				setSessionToken={setSessionToken}
				isLoading={isLoading}
				showPickupAvailable={showPickupAvailable}
				setShowPickupAvailable={setShowPickupAvailable}
			/>
			<MapContainer />
			<Box
				className={pickupConfirmLocationContainerAnimatedStyles}
				data-visible={
					showConfirmation &&
					((selectedLocation && !selectedLocation.invalidLocation) ||
						isAreaLocationPickup(pickupLocationField))
				}
				data-map-open={isMapView}
			>
				<ConfirmLocationContent
					isMobile={isMobile}
					onSetUserDetails={onSetUserDetails}
					onSetTourUserDetails={onSetTourUserDetails}
				/>
			</Box>
		</Box>
	);
};

export default SlideCommonContent;
