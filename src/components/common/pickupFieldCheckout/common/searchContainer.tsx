import { useEffect, useState } from 'react';

import { Box, Icon, Text } from '@headout/eevee';
import ChevronRight from '@headout/onix/web/ui/chevron/stroke/ChevronRight';
import MapFilled from '@headout/onix/web/ui/fill/MapFilled';

import Conditional from 'Components/common/conditional';
import PickupSearchResult from 'Components/common/pickupFieldCheckout/common/searchResult';
import ViewOnMapCTA from 'Components/common/pickupFieldCheckout/common/viewOnMapCTA';
import { EVENT } from 'Components/common/pickupFieldCheckout/constants';
import { usePickupContext } from 'Components/common/pickupFieldCheckout/contexts/pickupContext';
import {
	pickupResultsContainerStyles,
	pickupResultsHeaderStyles,
} from 'Components/common/pickupFieldCheckout/styles';
import type { TSearchContainerProps } from 'Components/common/pickupFieldCheckout/types';

import { useIOSNoBounceFocus } from 'Hooks/smartPickup/useIOSNoBounceFocus';
import { trackEvent } from 'Utils/analytics';
import {
	isAreaLocationPickup,
	isPredefinedLocationPickup,
	setIsMapViewUtil,
	shouldNotRenderMapUtil,
} from 'Utils/pickupFieldCheckoutScreen';

import { strings } from 'Constants/strings';

const SearchContainer = ({
	isMobile = false,
	predictions,
	setSessionToken,
	isLoading,
	showPickupAvailable,
	setShowPickupAvailable,
}: TSearchContainerProps) => {
	const {
		isMapView,
		setIsMapView,
		setWasMapView,
		pickupLocationField,
		selectedLocation,
		invalidLocation,
		searchQuery,
		setSearchQuery,
		searchInputRef,
		isSearching,
	} = usePickupContext();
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

	useEffect(() => {
		const shouldShowHeader =
			selectedLocation?.invalidLocation ||
			searchQuery.trim().length === 0 ||
			!isSearching;
		setIsHeaderVisible(shouldShowHeader);
	}, [selectedLocation?.invalidLocation, searchQuery, isSearching]);

	const shouldShowCTA =
		!(
			shouldNotRenderMapUtil(pickupLocationField) &&
			!isPredefinedLocationPickup(pickupLocationField)
		) &&
		(searchQuery.trim().length === 0 || !isSearching);

	return (
		<Conditional if={!isMapView}>
			<Box
				className={pickupResultsContainerStyles}
				onTouchStart={dismissKeyboard}
				onPointerDown={dismissKeyboard}
				onMouseDown={dismissKeyboard}
				onTouchStartCapture={(e: React.TouchEvent<HTMLDivElement>) =>
					e.stopPropagation()
				}
				onMouseDownCapture={(e: React.MouseEvent<HTMLDivElement>) =>
					e.stopPropagation()
				}
			>
				<Conditional if={shouldShowCTA}>
					<Box
						className={pickupResultsHeaderStyles}
						data-visible={isHeaderVisible}
					>
						<Conditional
							if={!shouldNotRenderMapUtil(pickupLocationField)}
						>
							<ViewOnMapCTA
								onClick={() => {
									setIsMapViewUtil(
										pickupLocationField,
										true,
										setIsMapView,
										setWasMapView,
									);
									// This was done to clear the search query
									// when the user clicks on the map view CTA on search results view
									if (!invalidLocation) {
										setSearchQuery('');
									}
									trackEvent({
										eventName:
											EVENT.NAME
												.SMART_PICKUPS_LOCATE_ON_MAP_CLICKED,
										type: isAreaLocationPickup(
											pickupLocationField,
										)
											? EVENT.TYPE.AREA
											: EVENT.TYPE.PREDEFINED,
										source: EVENT.SOURCE.MAP,
										location: invalidLocation,
									});
								}}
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
								{...(selectedLocation?.invalidLocation
									? { linkType: 'grey1' }
									: {})}
							/>
						</Conditional>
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
	);
};

export default SearchContainer;
