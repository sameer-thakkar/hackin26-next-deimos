import { useEffect, useState } from 'react';

import { Box, Icon, Text } from '@headout/eevee';
import ChevronRight from '@headout/onix/web/ui/chevron/stroke/ChevronRight';
import MapFilled from '@headout/onix/web/ui/fill/MapFilled';

import Conditional from 'Components/common/conditional';
import SearchInput from 'Components/common/pickupFieldCheckout/common/searchInput';
import PickupSearchResult from 'Components/common/pickupFieldCheckout/common/searchResult';
import ViewOnMapCTA from 'Components/common/pickupFieldCheckout/common/viewOnMapCTA';
import { LOCATION_SOURCE } from 'Components/common/pickupFieldCheckout/constants';
import { usePickupContext } from 'Components/common/pickupFieldCheckout/contexts/pickupContext';
import {
	pickupResultsContainerStyles,
	pickupResultsHeaderMobileStyles,
	pickupResultsHeaderStyles,
	pickupSearchContainerStyles,
} from 'Components/common/pickupFieldCheckout/styles';
import type { TSearchContainerProps } from 'Components/common/pickupFieldCheckout/types';

import useGooglePlaceAutocomplete from 'Hooks/smartPickup/useGooglePlaceAutocomplete';
import useSessionToken from 'Hooks/smartPickup/useSessionToken';
import { useGoogleMapsScript } from 'Utils/common/googleMapsScriptLoader';
import { isPredefinedLocationPickup } from 'Utils/pickupFieldCheckoutScreen';

import { strings } from 'Constants/strings';

function useIOSNoBounceFocus(inputRef: React.RefObject<HTMLInputElement>) {
	useEffect(() => {
		const el = inputRef.current;
		if (!el) return;

		// On iOS, prevent Safari's built-in "pan to focus" and do our own focus.
		const onTouchStartCapture = (e: TouchEvent) => {
			e.preventDefault(); // stop Safari from auto-scrolling/panning

			try {
				(el as any).focus({ preventScroll: true });
			} catch {
				el.focus();
			}
		};

		el.addEventListener('touchstart', onTouchStartCapture, {
			capture: true,
			passive: false,
		});

		return () => {
			el.removeEventListener('touchstart', onTouchStartCapture, {
				capture: true,
			} as any);
		};
	}, [inputRef]);
}

const SearchContainer = ({ isMobile = false }: TSearchContainerProps) => {
	const {
		hideMap,
		setHideMap,
		pickupLocationField,
		selectedLocation,
		setSelectedLocation,
		showPredictions,
		setShowPredictions,
		searchQuery,
		setSearchQuery,
		searchInputRef,
	} = usePickupContext();

	const [isSearchInputFocused, setIsSearchInputFocused] = useState(false);
	const { isLoaded } = useGoogleMapsScript();
	const [sessionToken, setSessionToken] = useSessionToken(
		isLoaded,
		isSearchInputFocused,
	);
	const [showInputError, setShowInputError] = useState(false);
	const { predictions, setPredictions, isLoading } =
		useGooglePlaceAutocomplete(
			searchQuery,
			sessionToken,
			isLoaded,
			showPredictions,
			300,
		);
	const [showPickupAvailable, setShowPickupAvailable] = useState(true);
	const [isHeaderVisible, setIsHeaderVisible] = useState(false);

	useIOSNoBounceFocus(searchInputRef);

	const dismissKeyboard = () => {
		if (
			searchInputRef.current &&
			document.activeElement === searchInputRef.current
		) {
			searchInputRef.current.blur();
			return;
		}
	};

	const handleSearchQueryChange = (value: string) => {
		setSearchQuery(value);
		setShowPredictions(true);
		setShowPickupAvailable(true);
		if (selectedLocation?.source === LOCATION_SOURCE.PREDICTION) {
			setSelectedLocation(null);
		}
	};

	const handleOnFocus = () => {
		setIsSearchInputFocused(true);
		if (isMobile || isPredefinedLocationPickup(pickupLocationField)) {
			setHideMap(true);
		}
	};

	const handleOnBlur = () => {
		setIsSearchInputFocused(false);
	};

	useEffect(() => {
		if (searchQuery.trim().length === 0) {
			setPredictions([]);
		}
	}, [searchQuery]);

	// This is to manage the input error state when the selected location is invalid
	useEffect(() => {
		if (selectedLocation?.invalidLocation) {
			setShowInputError(true);
		} else if (
			!selectedLocation ||
			(selectedLocation && !selectedLocation?.invalidLocation)
		) {
			setShowInputError(false);
		}
	}, [selectedLocation]);

	// This was to manage header visibility for smooth animations
	useEffect(() => {
		const shouldShowHeader =
			selectedLocation?.invalidLocation ||
			(searchQuery.trim().length === 0 &&
				!selectedLocation?.invalidLocation);
		setIsHeaderVisible(shouldShowHeader);
	}, [selectedLocation?.invalidLocation, searchQuery]);

	return (
		<Box className={pickupSearchContainerStyles}>
			<SearchInput
				handleSearchQueryChange={handleSearchQueryChange}
				searchQuery={searchQuery}
				setSearchQuery={setSearchQuery}
				setShowPickupAvailable={setShowPickupAvailable}
				showInputError={showInputError}
				handleOnFocus={handleOnFocus}
				handleOnBlur={handleOnBlur}
				predictions={predictions}
				isLoadingPredictions={isLoading}
				setSessionToken={setSessionToken}
				isMobile={isMobile}
				showPickupAvailable={showPickupAvailable}
				inputRef={searchInputRef}
			/>
			<Conditional if={hideMap}>
				<Box
					className={pickupResultsContainerStyles}
					onTouchStart={dismissKeyboard}
					onPointerDown={dismissKeyboard}
					onMouseDown={dismissKeyboard}
					onTouchStartCapture={(
						e: React.TouchEvent<HTMLDivElement>,
					) => e.stopPropagation()}
					onMouseDownCapture={(e: React.MouseEvent<HTMLDivElement>) =>
						e.stopPropagation()
					}
				>
					<Conditional
						if={
							selectedLocation?.invalidLocation &&
							isPredefinedLocationPickup(pickupLocationField)
						}
					>
						<Box
							className={
								isMobile
									? pickupResultsHeaderMobileStyles
									: pickupResultsHeaderStyles
							}
							data-visible={isHeaderVisible}
						>
							<Text
								textStyle='para.regular'
								color='core.warningred.600'
							>
								{
									strings.PICKUP_FIELD_CHECKOUT
										.PICKUP_NOT_AVAILABLE
								}
							</Text>
						</Box>
					</Conditional>
					<Conditional
						if={
							searchQuery.trim().length === 0 &&
							!selectedLocation?.invalidLocation
						}
					>
						<Box
							className={pickupResultsHeaderStyles}
							data-visible={isHeaderVisible}
						>
							<ViewOnMapCTA
								onClick={() => setHideMap(false)}
								iconRight={
									<Icon
										svg={ChevronRight}
										height={12}
										width={12}
									/>
								}
								iconLeft={
									<Icon
										svg={MapFilled}
										height={16}
										width={16}
									/>
								}
								text={
									strings.PICKUP_FIELD_CHECKOUT.LOCATE_ON_MAP
								}
							/>
							<Conditional
								if={isPredefinedLocationPickup(
									pickupLocationField,
								)}
							>
								<Text
									textStyle='ui.label.regular'
									color='core.grey800'
								>
									{strings.formatString(
										strings.PICKUP_FIELD_CHECKOUT
											.SEARCH_CONTAINER
											.PREDEFINED_LOCATIONS,
										pickupLocationField?.locationConfig
											?.predefinedLocations?.length ?? 0,
									)}
								</Text>
							</Conditional>
						</Box>
					</Conditional>
					<PickupSearchResult
						setSessionToken={setSessionToken}
						predictions={predictions ?? []}
						isMobile={isMobile}
						searchQuery={searchQuery}
						setSearchQuery={setSearchQuery}
						showPickupAvailable={showPickupAvailable}
						setShowPickupAvailable={setShowPickupAvailable}
						isLoadingPredictions={isLoading}
						isHeaderVisible={isHeaderVisible}
					/>
				</Box>
			</Conditional>
		</Box>
	);
};

export default SearchContainer;
