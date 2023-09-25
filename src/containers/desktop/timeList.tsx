import React from 'react';
import { connect } from 'react-redux';
// @ts-expect-error TS(7016): Could not find a declaration file for module 'reac... Remove this comment to see the full error message
import { animateScroll as reactScroll } from 'react-scroll';
// @ts-expect-error TS(7016): Could not find a declaration file for module 'loda... Remove this comment to see the full error message
import groupBy from 'lodash.groupby';
import styled from 'styled-components';

import {
	getFontDetailsByLabel,
	TabularDropdown,
	TextBlock,
} from '@headout/aer';

import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import TourTimeListItem from 'Components/common/timeListItem';
import TimeButton from 'Components/desktop/timeButton';

import { Chevron } from 'Assets/commonSvgs';

import { trackEvent } from 'Utils/analytics';
import {
	getAnalyticsFlowType,
	getFlexiTours,
	getInventoryType,
	getSchedule,
	hasSingleTimeSlot,
	hasValidTime,
	isFlexiTour,
	validateTimeSelection,
} from 'Utils/bookingFlowUtils';
import { timeComparator } from 'Utils/dateUtils';
import dayjs from 'Utils/dayjsUtil';
import { takeOutKeys } from 'Utils/gen';
import { getMinPriceTag } from 'Utils/pricingUtils';
import {
	getFirstAvailableTour,
	hasMultipleAvailableVariants,
} from 'Utils/productUtils';
import { getBooking, getPricing, getProduct } from 'Utils/stateUtils';
import { getOpenCloseTime } from 'Utils/tourUtils';
import { formatErrorMessage } from 'Utils/validationUtils';

import { setBookingTime } from 'Actions/booking';

import { FLEXIBLE_START_TIME } from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import TYPE_LABELS from 'Static/typography/labels';

const TimeListDropdown = styled.div`
	padding: 0;
	display: grid;

	.core-dropdown-wrapper {
		width: 100%;
	}

	.core-dropdown {
		width: 40rem;
		height: unset;
		padding: 0 1.6rem 0 0.8rem;
		display: flex;
		align-items: center;
		box-sizing: border-box;
		border-radius: 4px;
		border: 1px solid
			${({
				// @ts-expect-error TS(2339): Property 'highlight' does not exist on type 'Pick<... Remove this comment to see the full error message
				highlight,
			}) =>
				highlight ? colors.DS_WARNING_RED.LIGHT_TONE1 : colors.GREY.E2};
		background-clip: padding-box;
		position: relative;

		&:hover {
			box-shadow: 0 3px 4px ${colors.GREY.F3};
		}

		.inner-label {
			position: sticky;
			top: 0;
			z-index: 100;
			background: ${colors.GREY.F8};
			width: 100%;
			font-size: 11px;
			line-height: 14px;
			padding: 12px;
			border-radius: 4px 4px 0 0;
		}

		.list {
			position: absolute;
			top: 5.75rem;
			margin-bottom: 5rem;
			width: 100%;
			max-height: 40rem;
			z-index: 99;
			background: ${colors.WHITE};
			min-width: 100%;
			padding: 1.2rem 0;
			box-shadow: 0 0 1px rgba(0, 0, 0, 0.1), 0 2px 8px rgba(0, 0, 0, 0.1);
			border: 0.5px solid rgba(250, 250, 250, 0.6);
			border-radius: 8px;
			overflow: auto;
			box-sizing: border-box;
			left: 0;

			.list-item {
				position: relative;
				width: 100%;
				height: unset;
				padding: 0 0.8rem;
				display: flex;
				align-items: center;
				list-style: none;
				border: none;

				.time-zone {
					display: none;
				}
			}
			.list-item:last-child > div {
				border-bottom: none;
			}
		}

		.list {
			.timezone-suffix {
				display: none;
			}
		}

		.selected-list-item {
			display: flex;
			align-items: center;
			width: 100%;
			height: 100%;
			cursor: pointer;

			.price-block {
				display: none;
			}

			.core-arrow-wrapper {
				height: unset;
				padding: 2rem 0;
				width: initial;

				svg {
					height: 0.85rem;
				}
			}

			svg.dropdown-arrow {
				right: 1.5em;
				width: 1.5em;
				height: 1.5em;
			}

			.time-list-item-container {
				padding-right: 3.6em;
				border-left: none !important;
				margin-left: 0 !important;

				.from-price-wrapper {
					display: none;
				}
			}

			.slot-info,
			.time-slot-booster {
				display: none;
			}
		}
	}

	.time-list-item-container {
		display: flex;
		flex-direction: row;
		width: 100%;
		height: unset;
		padding: 2rem 0;
		align-items: center;
		justify-content: flex-start;
		cursor: pointer;

		&.single-time-slot-container {
			padding-left: 2rem;
			padding-right: 2rem;
			padding-top: 0;
			border-bottom: none;
			display: initial;
		}

		.time-availability {
			display: flex;
			flex-direction: column;

			.time {
				${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)};
				text-align: left;
				color: ${colors.GREY['44']};
			}

			.single-time-slot {
				font-size: 1.2rem;
			}

			.seats-left {
				display: flex;
				align-items: center;
				padding-top: 0.2em;

				span {
					font-size: 1.2rem;
					text-align: left;
					color: ${colors.YELLOW};
					display: flex;
					align-items: center;

					svg {
						fill: ${colors.YELLOW};
						width: 1.2em;
						height: 1.2em;
						margin-right: 0.3em;
					}
				}
			}
		}
	}

	.time-list-button-container {
		padding: 0 2em;
		height: 5.8em;
		margin-right: 2.4em;
		display: flex;
		justify-content: center;
		align-items: center;
		border: 0.1em solid ${colors.GREY.DA};
		cursor: pointer;

		&:hover {
			.time {
				color: ${colors.PURPS};
			}
		}

		.time {
			font-family: ${fonts.HALYARD.TEXT};
			font-size: 1.7rem;
			line-height: 2rem;
			text-align: left;
			color: ${colors.GREY['44']};

			&.active {
				color: ${colors.PURPS};
			}
		}

		&.active {
			border: 0.1rem solid ${colors.PURPS};
			border-bottom: 0.4rem solid ${colors.PURPS};
		}
	}

	@media (max-width: 768px) {
		padding-bottom: 4rem;
		grid-row-gap: 1.2rem;

		.time-list-item-container {
			margin: 0.5rem 0;
			border: 0.1rem solid ${colors.GREY.E2};
			border-radius: 6px;
			height: initial;
			min-height: initial;

			.time-availability {
				.time {
					font-family: ${fonts.HALYARD.TEXT};
					font-size: 1.5rem;
					line-height: 2rem;
					color: ${colors.GREY['44']};

					&.active {
						color: ${colors.PURPS};
					}
				}
			}

			&.active {
				border: 0.1rem solid ${colors.PURPS_LEVEL[10]};
				background: ${colors.PURPS_LEVEL[10]};
			}
		}
	}
`;
const TitleText = styled.div`
	margin: 2rem 0 2.4rem;

	.select-text {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
		color: ${colors.GREY['44']};

		@media (max-width: 768px) {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)};
		}
	}
`;

const TimeSelectionWrapper = styled.div<{ isSingleTimeSingleTour: boolean }>`
	display: grid;
	grid-template-columns: ${({ isSingleTimeSingleTour }) =>
		isSingleTimeSingleTour ? '1fr' : 'auto auto'};
	justify-content: space-between;
	align-items: center;
`;

const Placeholder = styled.div`
	display: flex;
	width: 100%;
	margin-left: 0.8rem;
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)};
`;

type TimeListProps = {
	id?: string;
	pricing?: any;
	booking?: any;
	onTimeChange?: (...args: any[]) => any;
	product?: any;
	disableScroll?: boolean;
};

type TimeListState = any;

class TimeList extends React.Component<TimeListProps, TimeListState> {
	constructor(props: TimeListProps) {
		super(props);
		(this as any).containerRef = React.createRef();
		const {
			booking: { selectedDate, selectedTourId },
		} = props;
		if (!this.isSelectionAvailable(selectedDate, selectedTourId)) return;
		this.computeTimeInventoryMap(this.props);
	}

	state = {
		isDropdownOpen: false,
	};

	scrollToCenter = () => {
		const containerEl = (this as any).containerRef.current;
		// @ts-expect-error TS(2339): Property 'shouldAutoScroll' does not exist on type... Remove this comment to see the full error message
		const { shouldAutoScroll } = this.props;
		if (!containerEl || !shouldAutoScroll) return;
		const containerRect = containerEl.getBoundingClientRect();
		const offset = 100;
		const scrollTopDistance = window?.scrollY + containerRect.top;
		const screenCenterDistance = window?.innerHeight / 2;
		const elementHeight = containerRect.height + offset;
		const scrollPosition =
			scrollTopDistance - screenCenterDistance + elementHeight;

		if (elementHeight > 0) reactScroll.scrollTo(scrollPosition);
	};

	componentDidMount() {
		const {
			booking: { selectedDate, selectedTourId },
			pricing,
			disableScroll,
			product,
		} = this.props;
		const hasSingleVariant = !hasMultipleAvailableVariants(product);

		if (!hasSingleVariant && !selectedTourId) {
			return;
		}

		if (!disableScroll) this.scrollToCenter();

		const firstTour = getFirstAvailableTour({ pricing, selectedDate });
		this.scrollToCenter();
		const tourId = hasSingleVariant
			? String(firstTour?.id)
			: selectedTourId;

		if (!selectedDate) {
			return;
		}

		if (!selectedDate || !this.isSelectionAvailable(selectedDate, tourId)) {
			return;
		}

		this.computeTimeInventoryMap(this.props);
		const isFlexiStartTime =
			this.getTimeItemsToDisplay().showFlexibleStartBanner;
		/* using flexibleTiming condition because it will set the selectedTime
		 to some fixed value and onClicking back other timeSlot will became unavailable*/
		if (!this.props.booking?.selectedTime || isFlexiStartTime) {
			// @ts-expect-error TS(2554): Expected 1 arguments, but got 0.
			this.selectFirstAvailableTimeSlot();
		}
	}

	isSelectionAvailable = (selectedDate: any, selectedTourId: any) => {
		const timeSlots = this.getInventorySlotsMapByTourDate(
			selectedTourId,
			selectedDate,
		);

		return timeSlots?.length;
	};

	UNSAFE_componentWillUpdate(nextProps: any) {
		const { booking: thisBooking, disableScroll } = this.props;
		const { booking: prevBooking } = nextProps;
		const {
			selectedDate: thisSelectedDate,
			selectedTourId: thisSelectedTourId,
		} = thisBooking;
		const {
			selectedDate: prevSelectedDate,
			selectedTourId: prevSelectedTourId,
		} = prevBooking;
		const shouldUpdate =
			thisSelectedDate !== prevSelectedDate ||
			thisSelectedTourId !== prevSelectedTourId;
		if (shouldUpdate) {
			if (!disableScroll) this.scrollToCenter();
			this.computeTimeInventoryMap(nextProps);
		}
	}

	componentDidUpdate(prevProps: TimeListProps) {
		const { isDropdownOpen } = this.state;
		const {
			// @ts-expect-error TS(2339): Property 'isTimeDropdownOpen' does not exist on ty... Remove this comment to see the full error message
			isTimeDropdownOpen,
			booking: { selectedTime },
		} = this.props;
		// @ts-expect-error TS(2339): Property 'isTimeDropdownOpen' does not exist on ty... Remove this comment to see the full error message
		const { isTimeDropdownOpen: prevIsTimeDropdownOpen } = prevProps;
		if (isTimeDropdownOpen && !isDropdownOpen) {
			this.setState({ isDropdownOpen: true });
		} else if (
			!isTimeDropdownOpen &&
			prevIsTimeDropdownOpen &&
			isDropdownOpen
		) {
			this.setState({ isDropdownOpen: false });
		}

		if (isDropdownOpen) {
			try {
				const containerEl = (this as any).containerRef.current;
				if (!containerEl) return;
				const { top, height } = containerEl
					.querySelector('.list')
					.getBoundingClientRect();
				const windowHeight = window?.innerHeight;
				const isDropdownOffscreen = windowHeight < top + height;

				if (isDropdownOffscreen) {
					this.scrollToCenter();
				}
			} catch (e) {
				//
			}
		}

		this.selectFirstAvailableTimeSlot(prevProps);
	}

	onTimeSlotClick = ({ selectedTimeKey, defaultSelection }: any) => {
		const { onTimeChange, id } = this.props;
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		onTimeChange({
			id,
			time: selectedTimeKey,
			defaultSelection,
		});
	};

	onDropdownOpen = () => {
		const { product, id, booking } = this.props;
		const { selectedTourId } = booking;
		trackEvent({
			eventName: 'Experience Time Dropdown Clicked',
			'Tour Group ID': Number(id),
			'Tour ID': selectedTourId,
			'Flow Type': getAnalyticsFlowType(product),
		});

		this.setState({ isDropdownOpen: true });
	};

	onDropdownClose = () => {
		// @ts-expect-error TS(2339): Property 'setDefaultOpen' does not exist on type '... Remove this comment to see the full error message
		const { setDefaultOpen } = this.props;
		if (setDefaultOpen) setDefaultOpen();
		this.setState({ isDropdownOpen: false });
	};

	onDropdownSelect = () => {
		this.setState({ isDropdownOpen: false });
	};

	onDropDownItemSelect = (selectedTimeKey: any) => {
		this.onTimeSlotClick({ selectedTimeKey });
	};

	/*
    If we have flexible start time items then club the
    items of type FLEXI_START into one and make
    Flexible Timing as a selectable option, rest everything else remains same
  */
	getTimeItemsToDisplay = () => {
		// Checking if any flexible tours exist, if yes filter them out
		const { pricing } = this.props;
		const { tourMap } = pricing;
		const flexiToursMap = getFlexiTours(tourMap);
		let showFlexibleStartBanner = false;
		let flexiToursTimeInventoryMap;
		if ((flexiToursMap as any).length > 0) {
			const flexiToursIds = takeOutKeys(flexiToursMap);
			showFlexibleStartBanner = true;
			flexiToursTimeInventoryMap = (this as any).timeInventoryMap.filter(
				(x: { tourId: any }) =>
					flexiToursIds.indexOf(String(x?.tourId)) === -1,
			);
		} else {
			flexiToursTimeInventoryMap = (this as any).timeInventoryMap;
		}
		flexiToursTimeInventoryMap = groupBy(
			flexiToursTimeInventoryMap,
			'startTime',
		);
		return { showFlexibleStartBanner, flexiToursTimeInventoryMap };
	};

	getMinPriceTagForFlexiTime = (
		tourMap: any,
		// @ts-expect-error TS(6133): 'inventoryMapByDateTime' is declared but its value... Remove this comment to see the full error message
		inventoryMapByDateTime,
		// @ts-expect-error TS(6133): 'selectedDate' is declared but its value is never ... Remove this comment to see the full error message
		selectedDate,
		currency: any,
	) => {
		/* Find flexi tour items possible and pass that inventory list to calculate the min price possible */
		const flexiToursMap = getFlexiTours(tourMap);
		const flexiToursIds = takeOutKeys(flexiToursMap);
		// Doing map here to support the getMinPriceTag func which expects something like
		// {id: {invObj}}
		// Here we have {id: {0: {invObj}}}
		const flexiInvList = (this as any).timeInventoryMap.filter(
			(x: { tourId: any }) =>
				flexiToursIds.indexOf(String(x?.tourId)) !== -1,
		);
		return getMinPriceTag({ inventories: flexiInvList, currency });
	};

	getTimeSlotsList() {
		const { id, product, pricing, booking } = this.props;
		const {
			currency,
			inventoryMapByDateTime,
			tourMap,
			tours,
			availabilities,
		} = pricing;
		const { selectedTime, selectedDate, selectedTourId } = booking;
		if (!(this as any).timeInventoryMap) return null;
		const { showFlexibleStartBanner, flexiToursTimeInventoryMap } =
			this.getTimeItemsToDisplay();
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

				return (
					<TourTimeListItem
						tgid={id}
						key={timeSlot}
						timeSlot={timeSlot}
						isActive={isActive}
						priceTag={priceTag}
						singleTimeSlotMode={
							(this as any).timeSlotsItemsLength === 1
						}
						hasSingleVariant={hasSingleVariant}
						// @ts-expect-error
						onDropDownItemSelect={
							isActive ? null : this.onDropDownItemSelect
						}
						duration={duration}
						inventoryType={inventoryType}
						inventory={slot?.[0]}
						tour={tour}
						openCloseTime={openCloseTime}
					/>
				);
			})
			.sort((a, b) => timeComparator(a, b));
		let flexiStartTimeHTML;
		if (showFlexibleStartBanner && (list as any).size === 0) {
			const inventory = availabilities.find(
				(x: any) => x?.startDate === selectedDate,
			);
			const { startTime, endTime, duration } = getSchedule(
				tour,
				inventory,
			);
			const inventoryType = getInventoryType(tour);
			const isActive = selectedTime === FLEXIBLE_START_TIME;
			flexiStartTimeHTML = (
				<TourTimeListItem
					key={FLEXIBLE_START_TIME}
					timeSlot={FLEXIBLE_START_TIME}
					isActive={isActive}
					priceTag={this.getMinPriceTagForFlexiTime(
						tourMap,
						inventoryMapByDateTime,
						selectedDate,
						currency,
					)}
					singleTimeSlotMode={
						(this as any).timeSlotsItemsLength === 1
					}
					hasSingleVariant={hasSingleVariant}
					// @ts-ignore
					onDropDownItemSelect={
						isActive ? null : this.onDropDownItemSelect
					}
					openCloseTime={getOpenCloseTime(
						startTime,
						endTime,
						inventoryType,
					)}
					inventory={inventory}
					tour={tour}
					duration={[null]}
				/>
			);

			return [flexiStartTimeHTML];
		}

		return [...list];
	}

	getInventorySlotsMapByTourDate = (
		selectedTourId: any,
		selectedDate: any,
	) => {
		const { pricing } = this.props;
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

	getTimeListDropDown() {
		const {
			id,
			booking: { selectedTime },
			// @ts-expect-error TS(2339): Property 'highlight' does not exist on type 'Reado... Remove this comment to see the full error message
			highlight,
		} = this.props;
		const { isDropdownOpen } = this.state;
		const timeSlotsList = this.getTimeSlotsList();
		// @ts-expect-error TS(2532): Object is possibly 'undefined'.
		if (timeSlotsList?.length > 1) {
			// @ts-expect-error TS(2531): Object is possibly 'null'.
			const selectedIndex = timeSlotsList.findIndex(
				x => x.key === selectedTime,
			);
			return (
				// @ts-expect-error TS(2769): No overload matches this call.
				<TimeListDropdown highlight={highlight}>
					<TabularDropdown
						open={isDropdownOpen}
						selectedIndex={selectedIndex}
						onOpen={this.onDropdownOpen}
						onClose={this.onDropdownClose}
						onSelect={this.onDropdownSelect}
						Chevron={Chevron}
						placeholder={
							<Placeholder>
								{strings.VP_TITLE_SELECT_TIME_SLOT}
							</Placeholder>
						}
						ariaLabelledBy='select-time'
						ariaDescribedBy='select-time-error'
					>
						{timeSlotsList}
					</TabularDropdown>
					<Conditional if={highlight}>
						<TextBlock
							id='select-time-error'
							typeSetLabel={TYPE_LABELS.UI_LABEL_SMALL}
							className='block'
							color={colors.WARNING_RED_1}
							tailwind='mt-6 absolute'
						>
							{formatErrorMessage(strings.SELECT_PREFERRED_TIME)}
						</TextBlock>
					</Conditional>
				</TimeListDropdown>
			);
		} else if (timeSlotsList?.length === 1) {
			return (
				<div className='single-time-single-tour-wrapper'>
					{timeSlotsList}
				</div>
			);
		} else {
			return null;
		}
	}

	getHorizontalTimeBlock = (
		timeSlot: any,
		isActive: any,
		slotTimeKey: any,
	) => (
		<TimeButton
			key={timeSlot}
			timeSlot={timeSlot}
			isActive={isActive}
			timeSlotKey={slotTimeKey}
			onTimeSlotClick={selectedTimeKey =>
				this.onTimeSlotClick({ selectedTimeKey })
			}
		/>
	);

	getFirstAvailableTimeKey = () =>
		Object.keys(groupBy((this as any).timeInventoryMap, 'startTime')).sort(
			(a, b) => dayjs(a, 'H:m:s').unix() - dayjs(b, 'H:m:s').unix(),
		)?.[0];

	computeTimeInventoryMap(nextProps: any) {
		const {
			booking: { selectedDate, selectedTourId },
			pricing,
			product,
		} = nextProps;
		const { tourMap } = pricing;
		const hasSingleVariant = !hasMultipleAvailableVariants(product);
		if (!hasSingleVariant && !selectedTourId) {
			return;
		}
		const firstTour = getFirstAvailableTour({ pricing, selectedDate });
		const tourId = hasSingleVariant
			? String(firstTour?.id)
			: selectedTourId;
		if (!selectedDate || !this.isSelectionAvailable(selectedDate, tourId)) {
			return;
		}

		// Check how this can be done better.
		const timeSlotsInvMap = groupBy(
			this.getInventorySlotsMapByTourDate(tourId, selectedDate),
			'startTime',
		);
		const allTourKeys = tourMap ? takeOutKeys(tourMap) : [];

		(this as any).timeInventoryMap = this.getInventorySlotsMapByTourDate(
			tourId,
			selectedDate,
		).filter(
			(x: { tourId: any }) =>
				allTourKeys.indexOf(String(x?.tourId)) !== -1,
		);
		// Try this without setting length initially
		(this as any).timeSlotsItemsLength = timeSlotsInvMap
			? Object.keys(timeSlotsInvMap).length
			: 0;
	}

	selectFirstAvailableTimeSlot(prevProps: any) {
		// @ts-expect-error TS(2339): Property 'disableAutoSelect' does not exist on typ... Remove this comment to see the full error message
		const { pricing, booking, disableAutoSelect } = this.props;

		const { booking: prevBooking } = prevProps ?? {};
		const {
			selectedDate: prevSelectedDate,
			selectedTourId: prevSelectedTourId,
		} = prevBooking ?? {};
		const { selectedDate, selectedTourId, selectedTime } = booking ?? {};

		if (
			selectedDate === prevSelectedDate &&
			selectedTourId === prevSelectedTourId
		)
			return;

		// If the current tour has flexible timings the selectedTime should be FLEXIBLE_START_TIME otherwise select the first time slot
		const { tourMap } = pricing;
		if (
			isFlexiTour(tourMap, selectedTourId) &&
			!hasValidTime(pricing, selectedDate, selectedTime)
		) {
			this.onTimeSlotClick({
				selectedTimeKey: FLEXIBLE_START_TIME,
				defaultSelection: true,
			});
			return;
		}
		const isSingleTime = (this as any).timeSlotsItemsLength === 1;
		const firstTimeSlot = this.getFirstAvailableTimeKey();

		if (
			isSingleTime &&
			!validateTimeSelection(pricing, selectedDate, selectedTime)
		) {
			this.onTimeSlotClick({
				selectedTimeKey: firstTimeSlot,
				defaultSelection: true,
			});
			return;
		}

		// On first render, i.e when `prevSelectedDate` is undefined, select the first timeslot
		if (!disableAutoSelect)
			this.onTimeSlotClick({
				selectedTimeKey: prevSelectedDate
					? selectedTime
					: firstTimeSlot,
				defaultSelection: true,
			});
	}

	/*
		Important: Check for TGIDs while making changes.
			2920 (Single tour case),
			3938 (Flexi with horizontal list)
			617 (Flexi with dropdown)
			7442 (Single time, single tour and flexi)
	*/
	render() {
		const {
			pricing,
			booking: { selectedDate, selectedTourId },
			// @ts-expect-error TS(2339): Property 'isMultiVariantSingleAvailability' does not ... Remove this comment to see the full error message
			isMultiVariantSingleAvailability,
			product,
		} = this.props;
		const { inventoryMap } = pricing;
		if (
			!selectedDate ||
			!this.isSelectionAvailable(selectedDate, selectedTourId)
		) {
			return null;
		}

		const isSingleTimeSingleVariant =
			(!hasMultipleAvailableVariants(product) ||
				isMultiVariantSingleAvailability) &&
			hasSingleTimeSlot(inventoryMap, selectedDate, selectedTourId);
		const isSingleTime = (this as any).timeSlotsItemsLength === 1;
		const timeListDropdown = this.getTimeListDropDown();
		const showHeading = !isSingleTimeSingleVariant && !isSingleTime;
		if (!timeListDropdown) return null;

		return (
			<TimeSelectionWrapper
				ref={(this as any).containerRef}
				isSingleTimeSingleTour={
					isSingleTimeSingleVariant || isSingleTime
				}
			>
				<Conditional if={showHeading}>
					<TitleText>
						<TextBlock
							as='h2'
							className='select-text'
							id='select-time'
							typeSetLabel={TYPE_LABELS.HEADING_REGULAR}
						>
							{strings.SELECT_PREFERRED_TIME}
						</TextBlock>
					</TitleText>
				</Conditional>
				{timeListDropdown}
			</TimeSelectionWrapper>
		);
	}
}

const mapStateToProps = (state: any, ownProps: any) => ({
	pricing: getPricing(state, ownProps.id),
	booking: getBooking(state, ownProps.id),
	product: getProduct(state, ownProps.id),
});

const mapDispatchToProps = {
	onTimeChange: setBookingTime,
};

const TimeListWrapper = connect(mapStateToProps, mapDispatchToProps)(TimeList);

export default TimeListWrapper;
