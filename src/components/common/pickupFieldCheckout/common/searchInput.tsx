import Input from '@headout/aer/src/atoms/Input';
import { Box, Icon, Text } from '@headout/eevee';
import SearchIcon from '@headout/onix/web/ui/stroke/miscellaneous/Search';

import Conditional from 'Components/common/conditional';
import PickupSearchResult from 'Components/common/pickupFieldCheckout/common/searchResult';
import { usePickupContext } from 'Components/common/pickupFieldCheckout/contexts/pickupContext';
import {
	pickupSearchBarMobileStyles,
	pickupSearchBarStyles,
	pickupSearchClearTextStyles,
	pickupSearchInputContainerStyles,
	pickupSearchInputStyles,
	pickupSearchResultDropdownContentContainerStyles,
} from 'Components/common/pickupFieldCheckout/styles';
import type { TSearchInputProps } from 'Components/common/pickupFieldCheckout/types';

import { isAreaLocationPickup } from 'Utils/pickupFieldCheckoutScreen';

import { strings } from 'Constants/strings';

const SearchInput = ({
	handleSearchQueryChange,
	searchQuery,
	setSearchQuery,
	setShowPickupAvailable,
	showInputError,
	handleOnFocus,
	handleOnBlur,
	predictions,
	isLoadingPredictions,
	setSessionToken,
	isMobile,
	showPickupAvailable,
	inputRef,
}: TSearchInputProps) => {
	const {
		selectedLocation,
		pickupLocationField,
		setSelectedLocation,
		setShowPredictions,
	} = usePickupContext();

	return (
		<Box
			className={
				isMobile ? pickupSearchBarMobileStyles : pickupSearchBarStyles
			}
		>
			<Box className={pickupSearchInputContainerStyles}>
				<Input
					inputRef={inputRef}
					placeholder={
						strings.PICKUP_FIELD_CHECKOUT.SEARCH_CONTAINER
							.SEARCH_PLACEHOLDER
					}
					handleChange={handleSearchQueryChange}
					value={searchQuery}
					size='full'
					className={pickupSearchInputStyles}
					onFocus={handleOnFocus}
					onBlur={handleOnBlur}
					customIcon={
						searchQuery.length > 0 ? (
							<Text
								className={pickupSearchClearTextStyles}
								textStyle='tags.regular'
								color='core.grey.900'
							>
								{strings.PICKUP_FIELD_CHECKOUT.SEARCH_CONTAINER.SEARCH_CLEAR_TEXT.toUpperCase()}
							</Text>
						) : (
							<Icon svg={SearchIcon} height={16} width={16} />
						)
					}
					iconSide='right'
					onIconClick={() => {
						if (searchQuery.length > 0) {
							setSearchQuery('');
							setShowPredictions(false);
							setShowPickupAvailable(true);
							if (
								selectedLocation?.invalidLocation ||
								isAreaLocationPickup(pickupLocationField)
							) {
								setSelectedLocation(null);
							}
						}
					}}
					isError={showInputError}
				/>
				<Conditional
					if={
						!isMobile &&
						isAreaLocationPickup(pickupLocationField) &&
						searchQuery.trim().length > 0
					}
				>
					<Box
						className={
							pickupSearchResultDropdownContentContainerStyles
						}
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
		</Box>
	);
};

export default SearchInput;
