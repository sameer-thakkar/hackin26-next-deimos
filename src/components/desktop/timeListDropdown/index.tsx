import React, { useEffect, useRef } from 'react';
import { connect, useSelector } from 'react-redux';
import { useSelect } from 'downshift';
// @ts-expect-error TS(7016): Could not find a declaration file for module 'loda... Remove this comment to see the full error message
import groupBy from 'lodash.groupby';

import TimeListItem from 'Components/common/timeListItem';

import { Chevron } from 'Assets/commonSvgs';

import { shouldTriggerScarcityBoosterExperiment } from 'Hooks/useScarcityBoosters';
import {
	getFlexiTours,
	getInventoryType,
	getSchedule,
	isFlexiStart,
} from 'Utils/bookingFlowUtils';
import { timeComparator } from 'Utils/dateUtils';
import { getABTestingVariantBySandboxId } from 'Utils/experiments/experimentUtils';
import { isElementInViewport, takeOutKeys } from 'Utils/gen';
import { getMinPriceTag } from 'Utils/pricingUtils';
import {
	getFirstAvailableTour,
	hasMultipleAvailableVariants,
} from 'Utils/productUtils';
import {
	getBooking,
	getPricing,
	getProduct,
	getSandboxID,
} from 'Utils/stateUtils';
import { getOpenCloseTime } from 'Utils/tourUtils';

import { FLEXIBLE_START_TIME } from 'Constants/constants';
import { EXPERIMENT_NAMES, VARIANTS } from 'Constants/experiments';
import { strings } from 'Constants/strings';

import { StyledPlaceholder, StyledTimeListDropdown } from './style';

const itemToString = (item: any) => {
	return item ? item.timeSlot : '';
};
type TProps = {
	id: string;
	product: any;
	pricing: any;
	booking: any;
	highlight: boolean;
	openUpwards: boolean;
	isOpen: boolean;
	onOpen: () => void;
	onClose: () => void;
	onItemSelect: (selectedTimeKey: any) => void;
};
const TimeListDropdown = ({
	id,
	product,
	pricing,
	booking,
	highlight,
	isOpen,
	onOpen,
	onClose,
	onItemSelect,
	openUpwards,
}: TProps) => {
	const { selectedTime, selectedTourId, selectedDate } = booking;
	const { hsid } = useSelector((state: any) => ({
		hsid: getSandboxID(state),
	}));

	const listRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		if (listRef.current && isOpen) {
			const isListInViewport = isElementInViewport(
				listRef.current,
				0,
				80,
			);
			if (!isListInViewport) {
				listRef.current.scrollIntoView({
					behavior: 'smooth',
					block: 'end',
				});
			}
		}
	}, [listRef, isOpen]);

	const usingScarcityBoosters =
		getABTestingVariantBySandboxId(
			EXPERIMENT_NAMES.SCARCITY_BOOSTERS,
			hsid,
			true,
		) === VARIANTS.SHOW_SCARCITY_BOOSTERS &&
		shouldTriggerScarcityBoosterExperiment({ pricing, selectedDate });

	const timeInventoryMap = getTimeInvMap(
		product,
		pricing,
		selectedDate,
		selectedTourId,
	);
	const singleTimeSlotMode = timeInventoryMap?.length === 1;
	const timeSlotsList = getTimeSlotsList({
		id,
		product,
		pricing,
		booking,
		timeInventoryMap,
	});

	const {
		getToggleButtonProps,
		getMenuProps,
		highlightedIndex,
		getItemProps,
	} = useSelect({
		items: (timeSlotsList as any[]) ?? [],
		itemToString,
		onIsOpenChange: changes => {
			changes.isOpen ? onOpen() : onClose();
		},
		onSelectedItemChange: ({ selectedItem }) => {
			onItemSelect(selectedItem.timeSlot);
			onClose();
		},
	});

	if (timeSlotsList?.length === 1) {
		const {
			priceTag,
			hasSingleVariant,
			openCloseTime,
			inventory,
			tour,
			duration,
			isActive,
			timeSlot,
			inventoryType,
		} = timeSlotsList[0] as any;

		const isFlexiStartTime = isFlexiStart(tour);

		if (isFlexiStartTime) {
			return (
				<div className='single-time-single-tour-wrapper'>
					<TimeListItem
						key={FLEXIBLE_START_TIME}
						timeSlot={FLEXIBLE_START_TIME}
						isActive={isActive}
						priceTag={priceTag}
						singleTimeSlotMode={singleTimeSlotMode}
						hasSingleVariant={hasSingleVariant}
						openCloseTime={openCloseTime}
						inventory={inventory}
						tour={tour}
						duration={duration}
					/>
				</div>
			);
		} else {
			return (
				<div className='single-time-single-tour-wrapper'>
					<TimeListItem
						tgid={id}
						key={timeSlot}
						timeSlot={timeSlot}
						isActive={true}
						isHovered={false}
						isSelectedOption={true}
						priceTag={priceTag}
						singleTimeSlotMode={singleTimeSlotMode}
						hasSingleVariant={hasSingleVariant}
						duration={duration}
						inventoryType={inventoryType}
						inventory={inventory}
						tour={tour}
						openCloseTime={openCloseTime}
					/>
				</div>
			);
		}
	} else if (timeSlotsList && timeSlotsList?.length > 1) {
		const selectedIndex = timeSlotsList.findIndex(
			(x: any) => x.key === selectedTime,
		);
		const selectedTimeSlot = timeSlotsList[selectedIndex];
		return (
			<StyledTimeListDropdown
				highlight={highlight}
				openUpwards={openUpwards}
				shouldShowScarcityBoosters={usingScarcityBoosters}
			>
				<div className='core-dropdown' style={{ padding: 0 }}>
					<StyledPlaceholder
						className='selected-list-item'
						{...getToggleButtonProps()}
						ref={listRef}
					>
						{selectedTimeSlot?.timeSlot ? (
							<TimeListItem
								tgid={id}
								key={selectedTimeSlot?.timeSlot}
								timeSlot={selectedTimeSlot?.timeSlot}
								isActive={true}
								isHovered={false}
								isSelectedOption={true}
								priceTag={selectedTimeSlot?.priceTag}
								singleTimeSlotMode={singleTimeSlotMode}
								hasSingleVariant={
									selectedTimeSlot?.hasSingleVariant
								}
								duration={selectedTimeSlot?.duration}
								inventoryType={selectedTimeSlot?.inventoryType}
								inventory={selectedTimeSlot?.inventory}
								tour={selectedTimeSlot?.tour}
								openCloseTime={selectedTimeSlot?.openCloseTime}
							/>
						) : (
							<div className='select-time-slot'>
								{strings.VP_TITLE_SELECT_TIME_SLOT}
							</div>
						)}
						<div className='core-arrow-wrapper'>
							<Chevron orientation={isOpen ? 'up' : 'down'} />
						</div>
					</StyledPlaceholder>
					<div ref={listRef} className='list-wrapper'>
						<ul
							className={`list ${!isOpen && 'hidden'}`}
							{...getMenuProps()}
						>
							<div className='list-content'>
								{isOpen &&
									timeSlotsList.map(
										(
											{
												id,
												key,
												timeSlot,
												isActive,
												priceTag,
												hasSingleVariant,
												duration,
												inventoryType,
												inventory,
												tour,
												openCloseTime,
											}: any,
											index,
										) => (
											<li
												className='list-item'
												key={
													timeSlot +
													selectedDate +
													booking?.selectedTourId
												}
												{...getItemProps({
													item: {
														id,
														key,
														timeSlot,
														isActive,
														priceTag,
														hasSingleVariant,
														duration,
														inventoryType,
														inventory,
														tour,
														openCloseTime,
													},
													index,
												})}
											>
												<TimeListItem
													tgid={id}
													key={
														timeSlot +
														selectedDate +
														booking?.selectedTourId
													}
													timeSlot={timeSlot}
													isActive={isActive}
													isHovered={
														highlightedIndex ===
														index
													}
													priceTag={priceTag}
													singleTimeSlotMode={
														singleTimeSlotMode
													}
													hasSingleVariant={
														hasSingleVariant
													}
													duration={duration}
													inventoryType={
														inventoryType
													}
													inventory={inventory}
													tour={tour}
													openCloseTime={
														openCloseTime
													}
													showScarcityBoostersTimeListItem={
														usingScarcityBoosters
													}
												/>
											</li>
										),
									)}
							</div>
						</ul>
					</div>
				</div>
			</StyledTimeListDropdown>
		);
	} else return null;
};

export const getTimeInvMap = (
	product: any,
	pricing: any,
	selectedDate: any,
	selectedTourId: any,
) => {
	const hasSingleVariant = !hasMultipleAvailableVariants(product);
	if (!hasSingleVariant && !selectedTourId) {
		return;
	}

	const firstTour = getFirstAvailableTour({ pricing, selectedDate });
	const tourId = hasSingleVariant ? String(firstTour?.id) : selectedTourId;
	if (!selectedDate || !isSelectionAvailable(pricing, tourId, selectedDate)) {
		return;
	}

	const timeInventoryMap = getInventorySlotsMapByTourDate(
		pricing,
		tourId,
		selectedDate,
	);

	return timeInventoryMap;
};
const isSelectionAvailable = (
	pricing: any,
	selectedTourId: any,
	selectedDate: any,
) => {
	const timeSlots = getInventorySlotsMapByTourDate(
		pricing,
		selectedTourId,
		selectedDate,
	);

	return timeSlots?.length;
};

const getInventorySlotsMapByTourDate = (
	pricing: any,
	selectedTourId: any,
	selectedDate: any,
) => {
	/**
	 * ideally String(tourId) should retrieve tour data since all JSON keys are string, however for
	 * reasons that are not clear, during a back interaction (or sometimes onload)
	 * the keys seems to be in integer format, hence String(tourId) fails to get the tourData
	 * since we are anyways moving out of immutable, i wrote this workaround after wasting almost a day debugging. (forgive me, im embarrassed.)
	 */
	const tourInventory =
		pricing?.inventoryMapByTourDate?.[String(selectedTourId)] ||
		pricing?.inventoryMapByTourDate?.[parseInt(selectedTourId)];
	return tourInventory?.[selectedDate];
};

export const getTimeSlotsList = ({
	id,
	product,
	pricing,
	booking,
	timeInventoryMap,
}: any) => {
	const { currency, tourMap, tours, availabilities } = pricing;
	const { selectedTime, selectedDate, selectedTourId } = booking;
	if (!timeInventoryMap) return null;

	const { showFlexibleStartBanner, flexiToursTimeInventoryMap } =
		getTimeItemsToDisplay(tourMap, timeInventoryMap);

	const hasSingleVariant = !hasMultipleAvailableVariants(product);
	const tour = hasSingleVariant
		? getFirstAvailableTour({ pricing, selectedDate })
		: tourMap?.[selectedTourId?.toString()]?.[0];
	const list = Object.keys(flexiToursTimeInventoryMap)
		.map(timeSlot => {
			const slot = flexiToursTimeInventoryMap[timeSlot];
			const isActive = timeSlot === selectedTime;
			const priceTag = getMinPriceTag({
				inventories: slot,
				currency,
			});
			const tourObject = hasSingleVariant ? tours?.[0] : tour; // Since single tour
			const { startTime, endTime, duration } = getSchedule(
				tourObject,
				slot?.[0],
			);
			const inventoryType = getInventoryType(tourObject);
			const openCloseTime = getOpenCloseTime(
				startTime,
				endTime,
				inventoryType,
			);
			return {
				id,
				key: timeSlot,
				timeSlot,
				isActive,
				priceTag,
				hasSingleVariant,
				duration,
				inventoryType,
				inventory: slot?.[0],
				tour,
				openCloseTime,
			};
		})
		.sort((a, b) => timeComparator(a, b));

	let flexiStartTimeHTML;
	if (showFlexibleStartBanner && list.length === 0) {
		const inventory = availabilities.find(
			(x: any) => x?.startDate === selectedDate,
		);
		const { startTime, endTime, duration } = getSchedule(tour, inventory);
		const inventoryType = getInventoryType(tour);
		const isActive = selectedTime === FLEXIBLE_START_TIME;
		flexiStartTimeHTML = {
			key: selectedTime,
			priceTag: getMinPriceTagForFlexiTime(tourMap, currency),
			hasSingleVariant,
			isActive,
			selectedTime,
			openCloseTime: getOpenCloseTime(startTime, endTime, inventoryType),
			inventory,
			inventoryType,
			tour,
			duration: [null],
			timeSlot: null,
		};
		return [flexiStartTimeHTML];
	}

	return [...list];
};

const getTimeItemsToDisplay = (tourMap: any, timeInventoryMap: any) => {
	const flexiToursMap = getFlexiTours(tourMap);
	let showFlexibleStartBanner = false;
	let flexiToursTimeInventoryMap;
	if ((flexiToursMap as any).length > 0) {
		const flexiToursIds = takeOutKeys(flexiToursMap);
		showFlexibleStartBanner = true;
		flexiToursTimeInventoryMap = timeInventoryMap.filter(
			(x: { tourId: any }) =>
				flexiToursIds.indexOf(String(x?.tourId)) === -1,
		);
	} else {
		flexiToursTimeInventoryMap = timeInventoryMap;
	}
	flexiToursTimeInventoryMap = groupBy(
		flexiToursTimeInventoryMap,
		'startTime',
	);
	return { showFlexibleStartBanner, flexiToursTimeInventoryMap };
};

const getMinPriceTagForFlexiTime = (tourMap: any, currency: any) => {
	/* Find flexi tour items possible and pass that inventory list to calculate the min price possible */
	const flexiToursMap = getFlexiTours(tourMap);
	const flexiToursIds = takeOutKeys(flexiToursMap);
	// Doing map here to support the getMinPriceTag func which expects something like
	// {id: {invObj}}
	// Here we have {id: {0: {invObj}}}
	const flexiInvList = (this as any).timeInventoryMap.filter(
		(x: { tourId: any }) => flexiToursIds.indexOf(String(x?.tourId)) !== -1,
	);
	return getMinPriceTag({ inventories: flexiInvList, currency });
};

const mapStateToProps = (state: any, ownProps: any) => ({
	pricing: getPricing(state, ownProps.id),
	booking: getBooking(state, ownProps.id),
	product: getProduct(state, ownProps.id),
});

export default connect(mapStateToProps)(TimeListDropdown);
