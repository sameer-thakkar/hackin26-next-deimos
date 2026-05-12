import Input from '@headout/aer/src/atoms/Input';
import { Box, Icon, Text } from '@headout/eevee';
import SearchIcon from '@headout/onix/web/ui/stroke/miscellaneous/Search';

import Conditional from 'Components/common/conditional';
import PickupSearchResult from 'Components/common/pickupFieldCheckout/common/searchResult';
import {
	EVENT,
	LOCATION_SOURCE,
} from 'Components/common/pickupFieldCheckout/constants';
import { usePickupContext } from 'Components/common/pickupFieldCheckout/contexts/pickupContext';
import {
	pickupSearchClearTextStyles,
	pickupSearchInputContainerStyles,
	pickupSearchInputStyles,
	pickupSearchResultDropdownContentContainerStyles,
} from 'Components/common/pickupFieldCheckout/styles';
import type { TSearchInputProps } from 'Components/common/pickupFieldCheckout/types';

import { trackEvent } from 'Utils/analytics';
import {
	isAreaLocationPickup,
	setIsMapViewUtil,
} from 'Utils/pickupFieldCheckoutScreen';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

const SearchInput = ({
	handleSearchQueryChange,
	searchQuery,
	setSearchQuery,
	setShowPickupAvailable,
	handleOnFocus,
	handleOnBlur,
	predictions,
	isLoadingPredictions,
	setSessionToken,
	isMobile,
	showPickupAvailable,
	inputRef,
}: TSearchInputProps) => {
	const intl = useIntlAdapter();
	const {
		selectedLocation,
		isMapView,
		setSelectedLocation,
		isSearching,
		invalidLocation,
		setIsSearching,
		setLocationDetailsWithDistances,
		setInvalidLocation,
		wasMapView,
		setIsMapView,
		pickupLocationField,
	} = usePickupContext();

	const handleSearchClear = () => {
		if (searchQuery.length > 0) {
			trackEvent({
				eventName: EVENT.NAME.SMART_PICKUPS_SEARCH_CLEARED,
				[EVENT.PROPERTY.TYPE]: isAreaLocationPickup(pickupLocationField)
					? EVENT.TYPE.AREA
					: EVENT.TYPE.PREDEFINED,
				[EVENT.PROPERTY.SOURCE]: EVENT.SOURCE.MAP,
				[EVENT.PROPERTY.VIEW]: wasMapView
					? EVENT.VIEW.MAP_VIEW
					: EVENT.VIEW.LIST_VIEW,
				[EVENT.PROPERTY.LOCATION]: invalidLocation,
			});

			setSearchQuery('');
			setIsSearching(false);
			setShowPickupAvailable(true);
			if (
				selectedLocation?.source === LOCATION_SOURCE.PREDICTION ||
				selectedLocation?.invalidLocation
			) {
				setSelectedLocation(null);
			}
			setLocationDetailsWithDistances([]);
			setInvalidLocation(null);
			if (isMobile && wasMapView) {
				setIsMapViewUtil(pickupLocationField, true, setIsMapView);
			}
		}
	};

	return (
		<Box className={pickupSearchInputContainerStyles}>
			<Input
				inputRef={inputRef}
				placeholder={
					isAreaLocationPickup(pickupLocationField)
						? intl.t(
								'PICKUP_FIELD_CHECKOUT.SEARCH_CONTAINER.SEARCH_PLACEHOLDER_AREA',
						  )
						: intl.t(
								'PICKUP_FIELD_CHECKOUT.SEARCH_CONTAINER.SEARCH_PLACEHOLDER_PREDEFINED',
						  )
				}
				handleChange={handleSearchQueryChange}
				value={searchQuery}
				size='full'
				className={pickupSearchInputStyles({
					isClearVisible: searchQuery.length > 0,
				})}
				onFocus={handleOnFocus}
				onBlur={handleOnBlur}
				customIcon={
					searchQuery.length > 0 ? (
						<Text
							className={pickupSearchClearTextStyles}
							textStyle='tags.regular'
							color='core.grey.900'
						>
							{intl
								.t(
									'PICKUP_FIELD_CHECKOUT.SEARCH_CONTAINER.SEARCH_CLEAR_TEXT',
								)
								.toUpperCase()}
						</Text>
					) : (
						<Icon svg={SearchIcon} height={16} width={16} />
					)
				}
				iconSide='right'
				onIconClick={handleSearchClear}
				hasCustomPadding
			/>
			<Conditional if={!isMobile && isMapView && isSearching}>
				<Box
					className={pickupSearchResultDropdownContentContainerStyles}
				>
					<PickupSearchResult
						predictions={predictions ?? []}
						setSessionToken={setSessionToken}
						isMobile={isMobile}
						searchQuery={searchQuery}
						setSearchQuery={setSearchQuery}
						showPickupAvailable={showPickupAvailable}
						setShowPickupAvailable={setShowPickupAvailable}
						isLoadingPredictions={isLoadingPredictions}
						isHeaderVisible={true}
					/>
				</Box>
			</Conditional>
		</Box>
	);
};

export default SearchInput;
