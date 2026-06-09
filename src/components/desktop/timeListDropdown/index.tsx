import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/router';
import { groupBy } from 'lodash-es';

import { Dropdown, Text } from '@headout/eevee';
import { css, cx } from '@headout/pixie/css';

import Conditional from 'Components/common/conditional';
import TimeListItem from 'Components/common/timeListItem';

import { Chevron } from 'Assets/commonSvgs';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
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
import { getMinPriceTag, getPriceTag, getTour } from 'Utils/pricingUtils';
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
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { setTourTime } from 'Actions/booking';

import { BOOKING_FLOW_TYPE, FLEXIBLE_START_TIME } from 'Constants/constants';
import { EXPERIMENT_NAMES, VARIANTS } from 'Constants/experiments';

import {
	dropdownContentStyles,
	scarcityBoosterStyles,
	scrollBarPaddingOverride,
	StyledTimeListDropdown,
	triggerStyles,
} from './style';

type TProps = {
	id: string;
	product: any;
	pricing: any;
	booking: any;
	highlight: boolean;
	highlightText?: string;
	openUpwards: boolean;
	isOpen: boolean;
	onOpen: () => void;
	onClose: () => void;
	onItemSelect: (
		selectedTimeKey: any,
		price?: string,
		currency?: string,
	) => void;
	tourId?: string;
	isUserTriggered?: boolean;
	setIsTimeDropdownOpen: (open: boolean) => void;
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
	tourId,
	highlightText,
	isUserTriggered,
	setIsTimeDropdownOpen,
}: TProps) => {
	const intl = useIntlAdapter();
	const { selectedTourId, selectedDate, comboSelections } = booking;
	const { selectedTourTime, selectedTourDate } =
		comboSelections?.[tourId as string] ?? {};

	const { hsid } = useAppSelector(state => ({
		hsid: getSandboxID(state),
	}));

	const listRef = useRef<HTMLDivElement>(null);
	const isCombo = product?.flowType === BOOKING_FLOW_TYPE.COMBO;

	useEffect(() => {
		if (!isUserTriggered) return;
		const timeoutId = setTimeout(() => {
			const dropdownContent = document.querySelector(
				'[data-radix-popper-content-wrapper] .list-dropdown-content',
			) as HTMLElement;
			if (dropdownContent && isOpen) {
				const isDropdownContentInViewport = isElementInViewport(
					dropdownContent,
					0,
					80,
				);
				if (!isDropdownContentInViewport) {
					const rect = dropdownContent.getBoundingClientRect();
					const scrollY = window.scrollY;
					// If dropdown extends below viewport
					if (rect.bottom > window.innerHeight) {
						const overflowBottom = rect.bottom - window.innerHeight;
						window.scrollTo({
							top: scrollY + overflowBottom + 20, // 20px padding
							behavior: 'smooth',
						});
					}
				}
			}
		}, 200);
		return () => clearTimeout(timeoutId);
	}, [isOpen, selectedTourDate]);

	useEffect(() => {
		const timeoutId = setTimeout(() => {
			if (listRef.current && isOpen && tourId) {
				const activeTimeElement = document.getElementById(
					`time-list-item-${tourId}`,
				) as HTMLElement;

				if (!activeTimeElement) return;

				const isListInViewport = isElementInViewport(
					activeTimeElement,
					0,
					80,
				);

				if (!isListInViewport) {
					activeTimeElement?.scrollIntoView({
						behavior: 'smooth',
						block: 'center',
					});
				}
			}
		}, 200);

		return () => clearTimeout(timeoutId);
	}, [listRef, isOpen, selectedTourDate]);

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

	const isMounted = useRef(false);
	const timeDropDownRef = useRef<HTMLDivElement>(null);
	const triggerRef = useRef<HTMLButtonElement>(null);

	const [hasContentScroll, setHasContentScroll] = useState(false);

	const dispatch = useAppDispatch();
	const router = useRouter();

	const timeSlotsList = isCombo
		? getComboTimeSlotsList({
				product,
				pricing,
				booking,
				tourId,
				intl,
		  })
		: getTimeSlotsList({
				id,
				product,
				pricing,
				booking,
				timeInventoryMap,
				intl,
		  });

	useEffect(() => {
		if (isCombo && tourId && product && pricing) {
			const comboTimeList = getComboTimeSlotsList({
				product,
				pricing,
				booking,
				tourId,
				intl,
			});

			if (!comboTimeList?.length) return;

			const selectedIndex = comboTimeList?.findIndex(
				(x: any) => x.timeSlot === selectedTourTime,
			);

			if (comboTimeList?.length === 1 || !isMounted.current) {
				dispatch(
					setTourTime(
						{
							id,
							time: comboTimeList[0]?.timeSlot,
							tourId,
							tourIds: pricing.tourIds,
							defaultSelection: true,
						},
						false,
					),
				);
				isMounted.current = true;
				return;
			}

			if (selectedIndex === -1) {
				dispatch(
					setTourTime(
						{
							id,
							time: null,
							tourId,
							tourIds: pricing.tourIds,
							defaultSelection: true,
						},
						false,
					),
				);
				setIsTimeDropdownOpen(true);
				const query = { ...router.query };
				delete query[`time.${tourId}`];
				router.replace({ query }, undefined, { shallow: true });
				return;
			}
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [selectedTourDate, product, pricing, tourId]);

	useEffect(() => {
		if (router?.query?.[`time.${tourId}`] && isCombo) {
			const comboTimeList = getComboTimeSlotsList({
				product,
				pricing,
				booking,
				tourId,
			});
			const selectedTime = router?.query?.[`time.${tourId}`];
			const selectedIndex = comboTimeList?.findIndex(
				(x: any) => x.timeSlot === selectedTime,
			);
			if (selectedIndex !== -1) {
				dispatch(
					setTourTime(
						{
							id,
							time: selectedTime,
							tourId,
							tourIds: pricing.tourIds,
							defaultSelection: false,
						},
						true,
					),
				);
				setIsTimeDropdownOpen(false);
				return;
			}
		}
	}, []);

	useEffect(() => {
		setTimeout(() => {
			if (timeDropDownRef.current && isOpen) {
				const dropdownElement = timeDropDownRef.current;
				const rootFontSize = parseFloat(
					getComputedStyle(document.documentElement).fontSize,
				);
				const fullContentHeight =
					dropdownElement.scrollHeight / rootFontSize;

				if (fullContentHeight > 25) {
					setHasContentScroll(true);
				} else {
					setHasContentScroll(false);
				}
			}
		}, 10);
	}, [timeDropDownRef, isOpen, selectedTourDate]);

	const singleTimeSlotMode =
		product?.flowType === BOOKING_FLOW_TYPE.COMBO
			? timeSlotsList?.length === 1
			: timeInventoryMap?.length === 1;
	// Single time slot case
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
		} = timeSlotsList[0];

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
		}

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

	// Multiple time slots case
	if (timeSlotsList && timeSlotsList.length > 1) {
		const selectedIndex =
			product?.flowType === 'COMBO'
				? timeSlotsList.findIndex(
						(x: any) => x.timeSlot === selectedTourTime,
				  )
				: timeSlotsList.findIndex(
						(x: any) => x.key === booking?.selectedTime,
				  );

		const selectedTimeSlot = timeSlotsList[selectedIndex];

		return (
			<StyledTimeListDropdown
				openUpwards={openUpwards}
				highlight={highlight}
				shouldShowScarcityBoosters={usingScarcityBoosters}
			>
				<Dropdown.Root
					open={isOpen}
					onOpenChange={open => (open ? onOpen() : onClose())}
					modal={false}
				>
					<Dropdown.Trigger
						className={cx(
							'core-dropdown',
							'list',
							triggerStyles,
							`trigger-${tourId}`,
						)}
						data-qa-marker='time-dropdown'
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
								showScarcityBoostersTimeListItem={
									product?.flowType === 'COMBO'
										? false
										: usingScarcityBoosters
								}
								preventMarginBottom={true}
							/>
						) : (
							<div className='select-time-slot'>
								{intl.t('VP_TITLE_SELECT_TIME_SLOT')}
							</div>
						)}
						<div className='core-arrow-wrapper'>
							<Chevron orientation={isOpen ? 'up' : 'down'} />
						</div>
					</Dropdown.Trigger>

					<Dropdown.Content
						showScrollbar
						avoidCollisions={false}
						className={cx(
							dropdownContentStyles,
							'list-dropdown-content',
							hasContentScroll ? scrollBarPaddingOverride : '',
							usingScarcityBoosters ? scarcityBoosterStyles : '',
						)}
						side={openUpwards ? 'top' : 'bottom'}
						align='start'
						data-show-scarcity-boosters={usingScarcityBoosters}
						asChild
						onFocusOutside={e => {
							e.preventDefault();
						}}
						data-qa-marker='time-dropdown-list'
						onInteractOutside={event => {
							if (!isCombo) return;
							const target = event.target as HTMLElement;
							const hasDateBtnParent = target.closest(
								'[data-qa-marker="tour-date-btn"]',
							);
							if (hasDateBtnParent) {
								event.preventDefault();
							}
						}}
					>
						<div ref={timeDropDownRef}>
							<div ref={listRef}>
								{timeSlotsList.map(
									(timeSlot: any, index: number) => (
										<Dropdown.Item
											key={timeSlot.timeSlot}
											className='list-item'
											onSelect={() => {
												onItemSelect(
													timeSlot.timeSlot,
													timeSlot.priceTag?.price,
													timeSlot.priceTag?.currency
														?.code,
												);
												onClose();
											}}
										>
											<TimeListItem
												tgid={id}
												key={timeSlot.timeSlot}
												timeSlot={timeSlot.timeSlot}
												isActive={timeSlot.isActive}
												isHovered={false}
												priceTag={timeSlot.priceTag}
												singleTimeSlotMode={
													singleTimeSlotMode
												}
												isLastItem={
													index ===
													timeSlotsList.length - 1
												}
												tourId={tourId}
												hasSingleVariant={
													timeSlot.hasSingleVariant
												}
												duration={timeSlot.duration}
												inventoryType={
													timeSlot.inventoryType
												}
												inventory={timeSlot.inventory}
												tour={timeSlot.tour}
												openCloseTime={
													timeSlot.openCloseTime
												}
												showScarcityBoostersTimeListItem={
													usingScarcityBoosters
												}
												isCombo={isCombo}
												{...(isCombo && {
													onDropDownItemSelect:
														() => {
															dispatch(
																setTourTime(
																	{
																		id,
																		time: timeSlot.timeSlot,
																		tourId,
																		tourIds:
																			pricing.tourIds,
																		defaultSelection:
																			false,
																	},
																	true,
																),
															);
															setIsTimeDropdownOpen(
																false,
															);
														},
												})}
											/>
										</Dropdown.Item>
									),
								)}
							</div>
						</div>
					</Dropdown.Content>
				</Dropdown.Root>
				<Conditional if={highlight && highlightText}>
					<Text
						color='core.warningred.600'
						className={css({
							marginTop: 'space.6',
							textStyle: 'ui.label.regular',
						})}
					>
						{highlightText}
					</Text>
				</Conditional>
			</StyledTimeListDropdown>
		);
	}

	return null;
};

const getComboTimeSlotsList = ({
	id,
	product,
	pricing,
	tourId,
	booking,
	intl,
}: any) => {
	if (!booking?.comboSelections?.[tourId]) return [];

	const { selectedTourDate, selectedTourTime } = booking?.comboSelections?.[
		tourId
	] as any;
	const { inventoryMapByTourDate } = pricing;
	const hasSingleVariant = !hasMultipleAvailableVariants(product);
	const tour = getTour(pricing, tourId);
	const invSlots = inventoryMapByTourDate?.[tourId]?.[selectedTourDate];

	return invSlots
		?.map((timeSlot: any, index: number) => {
			const { duration, endTime } = getSchedule(tour, timeSlot, intl);

			const { startTime } = timeSlot;

			const inventoryType = getInventoryType(tour);

			return {
				id,
				key: index,
				timeSlot: startTime,
				isActive: startTime === selectedTourTime,
				priceTag: getPriceTag(timeSlot, pricing?.currency),
				hasSingleVariant,
				duration,
				inventoryType,
				inventory: timeSlot,
				tour,
				openCloseTime: getOpenCloseTime(
					startTime,
					endTime,
					inventoryType,
					intl,
				),
			};
		})
		.sort((a: any, b: any) => timeComparator(a, b));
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
	intl,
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
				intl,
			);
			const inventoryType = getInventoryType(tourObject);
			const openCloseTime = getOpenCloseTime(
				startTime,
				endTime,
				inventoryType,
				intl,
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
		const { startTime, endTime, duration } = getSchedule(
			tour,
			inventory,
			intl,
		);
		const inventoryType = getInventoryType(tour);
		const isActive = selectedTime === FLEXIBLE_START_TIME;
		flexiStartTimeHTML = {
			key: selectedTime,
			priceTag: getMinPriceTagForFlexiTime(tourMap, currency),
			hasSingleVariant,
			isActive,
			selectedTime,
			openCloseTime: getOpenCloseTime(
				startTime,
				endTime,
				inventoryType,
				intl,
			),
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

const ConnectedTimeListDropdown = (ownProps: any) => {
	const stateProps = useAppSelector((state: any) =>
		mapStateToProps(state, ownProps),
	);
	const dispatch = useAppDispatch();
	return (
		<TimeListDropdown {...ownProps} {...stateProps} dispatch={dispatch} />
	);
};

export default ConnectedTimeListDropdown;
