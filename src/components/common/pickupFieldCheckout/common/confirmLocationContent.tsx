import _ from 'lodash';
import type { Booking, TimingConfig } from 'src/types/booking';

import { Banner, Box, Button, Icon, Text } from '@headout/eevee';
import { Conditional } from '@headout/espeon/components/common/Conditional';
import ChevronRight from '@headout/onix/web/ui/chevron/stroke/ChevronRight';
import AlertTriangleFilled from '@headout/onix/web/ui/fill/AlertTriangleFilled';
import LocationFilled from '@headout/onix/web/ui/fill/LocationFilled';
import MapFilled from '@headout/onix/web/ui/fill/MapFilled';

import ViewOnMapCTA from 'Components/common/pickupFieldCheckout/common/viewOnMapCTA';
import { usePickupContext } from 'Components/common/pickupFieldCheckout/contexts/pickupContext';
import {
	ellipsisTextStyles,
	pickupConfirmClearButtonStyles,
	pickupConfirmLocationBannerStyles,
	pickupConfirmLocationButtonContainerMobileStyles,
	pickupConfirmLocationButtonContainerStyles,
	pickupConfirmLocationContentStyles,
	pickupConfirmLocationItemStyles,
	pickupConfirmLocationMobileNotesStyles,
	pickupConfirmLocationMobileStyles,
	pickupConfirmLocationNotesItemStyle,
	pickupConfirmLocationNotesListStyle,
	pickupConfirmLocationNotesStyles,
	pickupConfirmLocationStyles,
	pickupResultIconStyles,
	pickupResultItemDetailsStyles,
	pickupSearchClearTextStyles,
	pickupSlideHeaderStyles,
} from 'Components/common/pickupFieldCheckout/styles';
import type { TConfirmLocationContentProps } from 'Components/common/pickupFieldCheckout/types';
import RenderOneOf from 'Components/common/renderOneOf';

import LocationTickFilled from 'Assets/svg/LocationTickFilled';

import { getTourUserFields } from 'Utils/bookingUtils';
import {
	formatDurationToHoursMinutes,
	getHumanReadableTime,
} from 'Utils/dateUtils';
import {
	getAddressContent,
	getPickupLocationField,
	getPickupLocationFieldIndex,
	isAreaLocationPickup,
	isValidLocation,
} from 'Utils/pickupFieldCheckoutScreen';

import { strings } from 'Constants/strings';

const ConfirmLocationContent = ({
	isMobile = false,
	onSetUserDetails,
	onSetTourUserDetails,
	overrideSelectedLocation,
}: TConfirmLocationContentProps) => {
	const {
		selectedLocation: contextSelectedLocation,
		setHideMap,
		hideMap,
		setShowPickupSlide,
		isCombo,
		booking,
		pickupLocationField,
		setConfirmedLocation,
		setSelectedLocation,
		setSearchQuery,
	} = usePickupContext();

	// Use override if provided, otherwise use context value
	// This prevents content flickering during slide-out animations when selectedLocation
	// changes from invalid state back to null, keeping the UI frozen during transitions
	const selectedLocation =
		overrideSelectedLocation ?? contextSelectedLocation;

	const isInvalidSelectedLocation = () => {
		return (
			selectedLocation?.invalidLocation ||
			!selectedLocation?.displayName ||
			!selectedLocation?.address ||
			!selectedLocation?.latitude ||
			!selectedLocation?.longitude ||
			!isValidLocation(selectedLocation)
		);
	};

	const handleComboConfirmLocation = () => {
		if (!selectedLocation) return;
		const tourId = pickupLocationField?.tourId;
		const tourUserFields = getTourUserFields(booking, tourId);
		if (!tourUserFields) return;

		const updatedTourUserFields = _.cloneDeep(tourUserFields);
		const pickupField = getPickupLocationField(updatedTourUserFields[0]);
		const pickupFieldIndex = getPickupLocationFieldIndex(
			updatedTourUserFields[0],
		);
		const addressContent = getAddressContent(
			pickupLocationField,
			selectedLocation,
		);

		if (!pickupField || isInvalidSelectedLocation()) return;

		updatedTourUserFields[0][pickupFieldIndex].value = addressContent;
		updatedTourUserFields[0][pickupFieldIndex].address =
			selectedLocation?.address;
		updatedTourUserFields[0][pickupFieldIndex].latitude =
			selectedLocation?.latitude;
		updatedTourUserFields[0][pickupFieldIndex].longitude =
			selectedLocation?.longitude;
		updatedTourUserFields[0][pickupFieldIndex].edited = true;

		if (booking?.id && updatedTourUserFields && onSetTourUserDetails) {
			onSetTourUserDetails(booking.id, tourId, updatedTourUserFields);
		}
	};

	const handleNonComboConfirmLocation = () => {
		if (!selectedLocation) return;
		const userFields = booking?.userFields as Booking['userFields'];
		const primaryGuestFields = userFields?.[0];
		if (!primaryGuestFields) return;

		const pickupField = getPickupLocationField(primaryGuestFields);
		const pickupFieldIndex =
			getPickupLocationFieldIndex(primaryGuestFields);
		const addressContent = getAddressContent(
			pickupLocationField,
			selectedLocation,
		);

		if (!pickupField || isInvalidSelectedLocation()) return;

		const updatedUserFields = _.cloneDeep(userFields);

		updatedUserFields[0][pickupFieldIndex].value = addressContent;
		updatedUserFields[0][pickupFieldIndex].address =
			selectedLocation?.address;
		updatedUserFields[0][pickupFieldIndex].latitude =
			selectedLocation?.latitude;
		updatedUserFields[0][pickupFieldIndex].longitude =
			selectedLocation?.longitude;
		updatedUserFields[0][pickupFieldIndex].edited = true;

		if (booking?.id && updatedUserFields && onSetUserDetails) {
			onSetUserDetails(booking.id, updatedUserFields);
		}
	};

	const handleConfirmLocation = () => {
		if (isCombo) {
			handleComboConfirmLocation();
		} else {
			handleNonComboConfirmLocation();
		}
	};

	const getTimingContent = (timingConfig: TimingConfig | null) => {
		if (!timingConfig) return null;
		const timingType = pickupLocationField?.locationConfig?.timingType;
		const { startTime, endTime, minPeriod, maxPeriod } = timingConfig || {};

		switch (timingType) {
			case 'ABSOLUTE_TIME_RANGE':
				if (!startTime || !endTime) return null;
				const startTimeFormatted = getHumanReadableTime(startTime);
				const endTimeFormatted = getHumanReadableTime(endTime);
				// Fallback if TIMING_CONTENT doesn't exist
				const absoluteTimingContent =
					strings.PICKUP_FIELD_CHECKOUT?.TIMING_CONTENT
						?.ABSOLUTE_TIME_RANGE ||
					`You will be picked up between {0} - {1}`;
				return strings.formatString(
					absoluteTimingContent,
					startTimeFormatted ?? '',
					endTimeFormatted ?? '',
				);
			case 'RELATIVE_TIME_RANGE':
				if (!minPeriod || !maxPeriod) return null;
				const minPeriodMs = minPeriod * 60 * 1000;
				const maxPeriodMs = maxPeriod * 60 * 1000;
				const minPeriodFormatted =
					formatDurationToHoursMinutes(minPeriodMs);
				const maxPeriodFormatted =
					formatDurationToHoursMinutes(maxPeriodMs);
				// Fallback if TIMING_CONTENT doesn't exist
				const timingContent =
					strings.PICKUP_FIELD_CHECKOUT?.TIMING_CONTENT
						?.RELATIVE_TIME_RANGE ||
					`You will be picked up {0} - {1} before your experience.`;
				return strings.formatString(
					timingContent,
					minPeriodFormatted,
					maxPeriodFormatted,
				);
			case 'EXACT_TIME':
				if (!startTime) return null;
				const exactTimeFormatted = getHumanReadableTime(startTime);
				// Fallback if TIMING_CONTENT doesn't exist
				const exactTimingContent =
					strings.PICKUP_FIELD_CHECKOUT?.TIMING_CONTENT?.EXACT_TIME ||
					`You will be picked up at {0}`;
				return strings.formatString(
					exactTimingContent,
					exactTimeFormatted ?? '',
				);
			default:
				return null;
		}
	};

	const renderNotesBanner = (className?: string) => {
		const note = selectedLocation?.note;
		const timingConfig = selectedLocation?.timingConfig;

		const noteContent = note?.content;
		const timingContent = getTimingContent(timingConfig ?? null);
		const hasTiming = Boolean(timingContent);
		const hasNote = Boolean(noteContent);

		if (!hasNote && !hasTiming) return null;

		return (
			<Banner
				content={
					<Box>
						<Conditional if={hasTiming && hasNote}>
							<ul
								className={pickupConfirmLocationNotesListStyle({
									isMobile,
								})}
							>
								<li>
									<Text
										as='span'
										textStyle={
											isMobile
												? 'ui.label.small.heavy'
												: 'ui.label.regular.heavy'
										}
										color='core.grey.800'
										className={
											pickupConfirmLocationNotesItemStyle
										}
									>
										{timingContent}
									</Text>
								</li>
								<li>
									<Text
										as='span'
										textStyle={
											isMobile
												? 'ui.label.small'
												: 'ui.label.regular'
										}
										color='core.grey.800'
										className={
											pickupConfirmLocationNotesItemStyle
										}
									>
										{noteContent}
									</Text>
								</li>
							</ul>
						</Conditional>
						<Conditional if={hasTiming && !hasNote}>
							<Text
								as='span'
								textStyle={
									isMobile
										? 'ui.label.small.heavy'
										: 'ui.label.regular.heavy'
								}
								color='core.grey.800'
							>
								{timingContent}
							</Text>
						</Conditional>
						<Conditional if={!hasTiming && hasNote}>
							<Text
								as='span'
								textStyle={
									isMobile
										? 'ui.label.small'
										: 'ui.label.regular'
								}
								color='core.grey.800'
							>
								{noteContent}
							</Text>
						</Conditional>
					</Box>
				}
				size='small'
				isRounded={isMobile}
				icon={false}
				{...(className ? { className } : {})}
			/>
		);
	};

	return (
		<>
			<Conditional
				if={Boolean(
					!isMobile &&
						selectedLocation?.invalidLocation &&
						isAreaLocationPickup(pickupLocationField),
				)}
			>
				<Banner
					icon={
						<Icon
							svg={AlertTriangleFilled}
							height={20}
							width={20}
						/>
					}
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
					className={pickupConfirmLocationBannerStyles}
				/>
			</Conditional>
			<Conditional if={isMobile}>
				<Box className={pickupSlideHeaderStyles}>
					<Text textStyle='subheading.large' color='core.grey.900'>
						{
							strings.PICKUP_FIELD_CHECKOUT
								.PICKUP_CONFIRM_LOCATION_POPUP.TITLE
						}
					</Text>
					<Box
						className={pickupConfirmClearButtonStyles}
						onClick={() => {
							setSelectedLocation(null);
							if (isAreaLocationPickup(pickupLocationField)) {
								setSearchQuery('');
							}
						}}
					>
						<Text
							className={pickupSearchClearTextStyles}
							textStyle='tags.regular'
							color='core.grey.900'
						>
							{strings.PICKUP_FIELD_CHECKOUT.SEARCH_CONTAINER.SEARCH_CLEAR_TEXT.toUpperCase()}
						</Text>
					</Box>
				</Box>
			</Conditional>
			<Box
				className={
					isMobile
						? pickupConfirmLocationMobileStyles
						: pickupConfirmLocationStyles
				}
			>
				<RenderOneOf positionalConditions={[isMobile, !isMobile]}>
					<Box className={pickupConfirmLocationItemStyles}>
						<Box
							className={pickupResultIconStyles}
							data-selected={
								true && !selectedLocation?.invalidLocation
							}
						>
							<Icon
								svg={
									!selectedLocation?.invalidLocation
										? LocationTickFilled
										: LocationFilled
								}
								height={24}
								width={24}
							/>
						</Box>
						<Box className={pickupResultItemDetailsStyles}>
							<Text
								textStyle='heading.small'
								color={'core.grey.900'}
								className={ellipsisTextStyles}
							>
								{selectedLocation?.displayName}
							</Text>
							<Text
								textStyle='ui.label.small'
								color={'core.grey.700'}
								className={ellipsisTextStyles}
							>
								{selectedLocation?.address}
							</Text>
						</Box>
					</Box>
					<Box className={pickupConfirmLocationContentStyles}>
						<Conditional if={hideMap}>
							<ViewOnMapCTA
								onClick={() => {
									setHideMap(false);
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
										height={12}
										width={12}
									/>
								}
								text={
									selectedLocation?.invalidLocation
										? strings.PICKUP_FIELD_CHECKOUT
												.VIEW_ON_MAP
										: strings.PICKUP_FIELD_CHECKOUT
												.LOCATE_ON_MAP
								}
							/>
						</Conditional>
						<Text
							textStyle='subheading.large'
							className={ellipsisTextStyles}
						>
							{selectedLocation?.displayName}
						</Text>
						<Text
							textStyle='ui.label.regular'
							color='core.grey.800'
							className={ellipsisTextStyles}
						>
							{selectedLocation?.address}
						</Text>
					</Box>
				</RenderOneOf>
				<Conditional
					if={
						isMobile &&
						(selectedLocation?.invalidLocation || false) &&
						isAreaLocationPickup(pickupLocationField)
					}
				>
					<Text textStyle='para.regular' color='core.warningred.600'>
						{isAreaLocationPickup(pickupLocationField)
							? strings.PICKUP_FIELD_CHECKOUT
									.PICKUP_CONFIRM_LOCATION_POPUP.BANNER_TEXT
									.INVALID_LOCATION_AREA
							: strings.PICKUP_FIELD_CHECKOUT
									.PICKUP_CONFIRM_LOCATION_POPUP.BANNER_TEXT
									.INVALID_LOCATION}
					</Text>
				</Conditional>
				<Conditional
					if={isMobile && !selectedLocation?.invalidLocation}
				>
					{renderNotesBanner(pickupConfirmLocationMobileNotesStyles)}
				</Conditional>
				<Box
					className={
						isMobile
							? pickupConfirmLocationButtonContainerMobileStyles
							: pickupConfirmLocationButtonContainerStyles
					}
				>
					<Button
						as='button'
						size='medium'
						btnType={
							selectedLocation?.invalidLocation
								? 'black'
								: 'primary'
						}
						variant='primary'
						primaryText={
							selectedLocation?.invalidLocation
								? strings.PICKUP_FIELD_CHECKOUT
										.PICKUP_CONFIRM_LOCATION_POPUP
										.SELECT_ANOTHER_LOCATION
								: strings.PICKUP_FIELD_CHECKOUT
										.PICKUP_CONFIRM_LOCATION_POPUP.CONFIRM
						}
						onClick={() => {
							if (selectedLocation?.invalidLocation) {
								setSelectedLocation(null);
							} else {
								handleConfirmLocation();
								setShowPickupSlide(false);
								setConfirmedLocation(selectedLocation);
							}
						}}
					/>
				</Box>
			</Box>
			<Conditional if={!isMobile && !selectedLocation?.invalidLocation}>
				{renderNotesBanner(pickupConfirmLocationNotesStyles)}
			</Conditional>
		</>
	);
};

export default ConfirmLocationContent;
