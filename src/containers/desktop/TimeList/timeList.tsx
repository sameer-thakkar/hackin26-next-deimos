import type { ComponentProps } from 'react';
import { Component, createRef, useMemo } from 'react';
// @ts-expect-error TS(7016): Could not find a declaration file for module 'reac... Remove this comment to see the full error message
import { animateScroll as reactScroll } from 'react-scroll';
import { groupBy } from 'lodash-es';
/* eslint-disable-next-line no-restricted-imports */
import styled, { keyframes } from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { Text } from '@headout/eevee';
import { css } from '@headout/pixie/css';

import Conditional from 'Components/common/conditional';
import RenderOneOf from 'Components/common/renderOneOf';
import TimeButton from 'Components/desktop/timeButton';
import TimeListDropdown from 'Components/desktop/timeListDropdown';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import {
	doesCurrentTimeslotHaveLikelyToSellOutBooster,
	doesCurrentTimeslotHaveTicketsRemainingBooster,
	returnScarcityBoostersConfig,
} from 'Hooks/useScarcityBoosters';
import { trackEvent } from 'Utils/analytics';
import {
	checkNonFilterToursExist,
	getAnalyticsFlowType,
	getFilterVsTourIdMapping,
	getFlexiTours,
	hasSingleTimeSlot,
	hasValidTime,
	isFlexiTour,
	validateTimeSelection,
} from 'Utils/bookingFlowUtils';
import dayjs from 'Utils/dayjsUtil';
import { takeOutKeys } from 'Utils/gen';
import { getMinPriceTag, getPriceTag } from 'Utils/pricingUtils';
import {
	getFirstAvailableTour,
	hasMultipleAvailableVariants,
	isFilterPropertiesFlow,
	isGuidedTourFlow,
} from 'Utils/productUtils';
import {
	getBooking,
	getPriceFetchingStatus,
	getPricing,
	getProduct,
} from 'Utils/stateUtils';
import type { TIntlAdapter } from 'I18n/types';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { setBookingTime } from 'Actions/booking';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { BOOKING_FLOW_TYPE, FLEXIBLE_START_TIME } from 'Constants/constants';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const TitleText = styled.div`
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

const shine = keyframes`
  0% {
    background-position: -400px 0;
  }
  100% {
    background-position: 400 0;
  }
`;

export const Shimmer = styled.div`
	animation: ${shine} 2s infinite linear forwards;
	background: linear-gradient(to right, #f0f0f0 8%, #f9f7f7 38%, #f0f0f0 54%);
	background-size: 400px 100%;
	position: relative;
	width: 100%;
	height: 76px;
	border-radius: 8px;
`;

export interface TrackTimeChangeDesktopFuncProps {
	tourId?: string;
	price?: string;
	currency?: string;
	triggeredBy?: 'Automatic' | 'User';
	time?: string;
}

type TimeListProps = {
	id?: string;
	pricing?: any;
	booking?: any;
	onTimeChange?: (...args: any[]) => any;
	product?: any;
	disableScroll?: boolean;
	openUpwards?: boolean;
	highlight?: boolean;
	highlightText?: string;
	disableAutoSelect?: boolean;
	trackSelectionEventName?: string;
	scrollIntoView?: boolean;
	toggleAutoScrollTimeEl?: (...args: any[]) => any;
	shouldAutoScroll: boolean;
	offsetFromTop?: number;
	isPriceFetchInProgress?: boolean;
	isTimeDropdownOpen?: boolean;
	filterType?: string;
	customLabel?: string;
	trackTimeChangeFunc?: (args: TrackTimeChangeDesktopFuncProps) => void;
	intl: TIntlAdapter;
};

type TimeListState = any;

class TimeList extends Component<TimeListProps, TimeListState> {
	containerRef: React.RefObject<any>;
	timeSlotsItemsLength: number = 0;
	timeInventoryMap: Array<any> = [];
	prevSelectedTourId: React.MutableRefObject<number | null> = createRef();

	constructor(props: TimeListProps) {
		super(props);
		this.containerRef = createRef();
		const {
			booking: { selectedDate, selectedTourId },
		} = props;
		if (!this.isSelectionAvailable(selectedDate, selectedTourId)) return;
		this.computeTimeInventoryMap(this.props);
	}

	state = {
		isDropdownOpen: !this.props.booking?.selectedTime,
	};

	scrollToCenter = (isDropdownOffScreen?: boolean) => {
		const containerEl = this.containerRef.current;
		const { shouldAutoScroll, toggleAutoScrollTimeEl, offsetFromTop } =
			this.props;
		if (!containerEl || !shouldAutoScroll) return;
		if (this.props.scrollIntoView && !isDropdownOffScreen) {
			containerEl.scrollIntoView({
				behavior: 'smooth',
				block: 'nearest',
			});
		} else {
			const containerRect = containerEl.getBoundingClientRect();
			const offset = 100;
			const scrollTopDistance = window?.scrollY + containerRect.top;
			const screenCenterDistance = window?.innerHeight / 2;
			const elementHeight = containerRect.height + offset;
			const scrollPosition =
				scrollTopDistance -
				(offsetFromTop
					? offsetFromTop
					: screenCenterDistance - elementHeight);

			if (elementHeight > 0) reactScroll.scrollTo(scrollPosition);
		}

		if (toggleAutoScrollTimeEl) toggleAutoScrollTimeEl(false);
	};

	componentDidMount() {
		const {
			booking: { selectedDate, selectedTourId },
			pricing,
			product,
		} = this.props;
		const hasSingleVariant = !hasMultipleAvailableVariants(product);

		if (
			(!hasSingleVariant || isFilterPropertiesFlow(product)) &&
			!selectedTourId
		) {
			return;
		}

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
			pricing?.tourMap?.[selectedTourId]?.[0]?.inventoryType?.includes(
				'FLEXIBLE_START',
			);
		/* using flexibleTiming condition because it will set the selectedTime
		 to some fixed value and onClicking back other timeSlot will became unavailable*/

		const isSingleTime = this?.timeSlotsItemsLength === 1;

		if (isFlexiStartTime || isSingleTime) {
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
		const { booking: thisBooking } = this.props;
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
			this.computeTimeInventoryMap(nextProps);
		}
	}

	componentDidUpdate(prevProps: TimeListProps) {
		const { isDropdownOpen } = this.state;
		const { isTimeDropdownOpen, pricing, filterType, product, booking } =
			this.props;

		const { selectedTourId, filterValue } = booking;

		const isSingleTime = this.timeSlotsItemsLength === 1;
		const { isTimeDropdownOpen: prevIsTimeDropdownOpen } = prevProps;

		const filterVsTourIdMapping = filterType
			? getFilterVsTourIdMapping({
					pricing,
					filterType,
			  })
			: {};
		const isSingleVarinatLanguage =
			filterType &&
			filterValue &&
			isGuidedTourFlow(product) &&
			!checkNonFilterToursExist({
				pricing,
				filterType,
			})
				? filterVsTourIdMapping?.[filterValue].length === 1
				: false;
		const shouldScrollToTimeElement =
			!isSingleVarinatLanguage &&
			this.prevSelectedTourId.current !== selectedTourId &&
			selectedTourId &&
			this.prevSelectedTourId.current;

		if (isTimeDropdownOpen && !isDropdownOpen) {
			this.setState({ isDropdownOpen: true });
		} else if (
			!isTimeDropdownOpen &&
			prevIsTimeDropdownOpen &&
			isDropdownOpen
		) {
			this.setState({ isDropdownOpen: false });
		}

		if (!selectedTourId) this.prevSelectedTourId.current = null;

		if (
			shouldScrollToTimeElement &&
			booking?.isSelectPageExperimentalFlow?.desktop &&
			this.state.isDropdownOpen === false
		) {
			this.setState({ isDropdownOpen: true });
		}

		if (isDropdownOpen) {
			try {
				const isSingleTime = this.timeSlotsItemsLength === 1;
				const containerEl = this.containerRef.current;
				if (!containerEl) return;

				const containerElChild = !isSingleTime
					? containerEl.querySelector('.list')
					: containerEl.querySelector(
							'.single-time-single-tour-wrapper',
					  );

				const { top, height } =
					containerElChild.getBoundingClientRect();
				const windowHeight = window?.innerHeight;
				const isDropdownOffscreen = windowHeight < top + height;
				this.prevSelectedTourId.current = selectedTourId;
				if (isDropdownOffscreen && shouldScrollToTimeElement) {
					setTimeout(() => {
						this.scrollToCenter(isDropdownOffscreen);
					}, 0);
				}
			} catch (e) {
				//
			}
		}
		this.prevSelectedTourId.current = selectedTourId;
		if (isSingleTime && shouldScrollToTimeElement) {
			this.scrollToCenter();
		}

		this.selectFirstAvailableTimeSlot(prevProps);
	}

	onTimeSlotClick = ({
		selectedTimeKey,
		defaultSelection,
		price,
		currency,
	}: any) => {
		const {
			onTimeChange,
			id,
			trackSelectionEventName,
			booking: { selectedDate },
			trackTimeChangeFunc,
		} = this.props;
		onTimeChange?.({
			id,
			time: selectedTimeKey,
			defaultSelection,
		});
		if (trackSelectionEventName) {
			trackEvent({
				eventName: trackSelectionEventName,
				[ANALYTICS_PROPERTIES.SELECTED_DATE]: selectedDate,
				[ANALYTICS_PROPERTIES.TRIGGERED_BY]: defaultSelection
					? 'Automatic'
					: 'User',
			});
		}
		trackTimeChangeFunc?.({
			time: selectedTimeKey,
			price: price,
			currency: currency,
			triggeredBy: defaultSelection ? 'Automatic' : 'User',
			tourId: this.props.booking?.selectedTourId,
		});
	};

	onDropdownOpen = () => {
		const { product, id, booking, pricing } = this.props;
		const { selectedTourId, selectedDate, selectedTime } = booking;
		const {
			showDateLevelLikelyToSellOutBooster,
			toursWithTopLevelXTicketsLeft,
		} = returnScarcityBoostersConfig({
			pricing,
			selectedDate,
		});
		const currentTimeslotHasLikelyToSellOutBooster =
			doesCurrentTimeslotHaveLikelyToSellOutBooster({
				pricing,
				selectedDate,
				selectedTourId,
				selectedTime,
			});

		const { shouldShowTicketsRemainingBooster, remaining } =
			doesCurrentTimeslotHaveTicketsRemainingBooster({
				pricing,
				selectedDate,
				selectedTourId,
				selectedTime,
			});

		let scarcityBoostersProperties: Record<string, string> = {};

		if (
			showDateLevelLikelyToSellOutBooster ||
			currentTimeslotHasLikelyToSellOutBooster
		) {
			scarcityBoostersProperties = {
				[ANALYTICS_PROPERTIES.SCARCITY_BOOSTER_TYPE]:
					showDateLevelLikelyToSellOutBooster
						? 'Global Booster'
						: 'Time Booster',
			};
		}

		if (
			Object.keys(toursWithTopLevelXTicketsLeft ?? {}).length > 0 ||
			shouldShowTicketsRemainingBooster
		) {
			scarcityBoostersProperties = {
				...scarcityBoostersProperties,
				[ANALYTICS_PROPERTIES.TICKETS_LEFT_BOOSTER_TYPE]:
					shouldShowTicketsRemainingBooster
						? 'Time Booster'
						: 'Global Booster',
				[ANALYTICS_PROPERTIES.TICKETS_LEFT]: remaining,
			};
		}

		trackEvent({
			eventName: 'Experience Time Dropdown Clicked',
			'Tour Group ID': Number(id),
			'Tour ID': selectedTourId,
			'Flow Type': getAnalyticsFlowType(product),
			...scarcityBoostersProperties,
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

	onDropDownItemSelect = (
		selectedTimeKey: any,
		price?: string,
		currency?: string,
	) => {
		this.onTimeSlotClick({ selectedTimeKey, price, currency });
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
			flexiToursTimeInventoryMap = this.timeInventoryMap.filter(
				(x: { tourId: any }) =>
					flexiToursIds.indexOf(String(x?.tourId)) === -1,
			);
		} else {
			flexiToursTimeInventoryMap = this.timeInventoryMap;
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
		const flexiInvList = this.timeInventoryMap.filter(
			(x: { tourId: any }) =>
				flexiToursIds.indexOf(String(x?.tourId)) !== -1,
		);
		return getMinPriceTag({ inventories: flexiInvList, currency });
	};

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
		Object.keys(groupBy(this.timeInventoryMap, 'startTime')).sort(
			(a, b) => dayjs(a, 'H:m:s').unix() - dayjs(b, 'H:m:s').unix(),
		)?.[0];

	computeTimeInventoryMap(nextProps: any) {
		const {
			booking: { selectedDate, selectedTourId },
			pricing,
			product,
		} = nextProps;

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

		const tIM = this.getInventorySlotsMapByTourDate(tourId, selectedDate);

		this.timeInventoryMap = tIM;
		this.timeSlotsItemsLength = tIM?.length ?? 0;
	}

	selectFirstAvailableTimeSlot(prevProps: any) {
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
		const isSingleTime = this.timeSlotsItemsLength === 1;
		this.computeTimeInventoryMap(this.props);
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

		// Always select the first timeslot by default, regardless of disableAutoSelect
		if (!disableAutoSelect || !selectedTime) {
			// Always select the first timeslot by default
			let selectedTimeKey = firstTimeSlot;
			const priceTag = getPriceTag(
				this.timeInventoryMap?.find(
					i => i?.startTime === firstTimeSlot,
				),
				pricing?.currency,
			);

			const isSharedAirportTransferFlow =
				this.props.product?.flowType ===
					BOOKING_FLOW_TYPE.SHARED_AIRPORT_TRANSFER ||
				this.props.product?.flowType ===
					BOOKING_FLOW_TYPE.POINT_TO_POINT_TRANSPORT;

			if (isSharedAirportTransferFlow && selectedTime && !isSingleTime) {
				// check if the selected time is available in the inventory for tour
				selectedTimeKey =
					this.timeInventoryMap.find(
						(i: any) => i.startTime === selectedTime,
					)?.startTime ?? firstTimeSlot;
			}

			this.onTimeSlotClick({
				selectedTimeKey,
				defaultSelection: true,
				price: priceTag?.price,
				currency: pricing?.currency?.code,
				tourId: selectedTourId,
			});
		}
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
			booking: {
				selectedDate,
				selectedTourId,
				isSelectPageExperimentalFlow,
			},
			// @ts-expect-error TS(2339): Property 'isMultiVariantSingleAvailability' does not ... Remove this comment to see the full error message
			isMultiVariantSingleAvailability,
			product,
			isPriceFetchInProgress,
			customLabel,
			intl,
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
		const isSingleTime = this.timeSlotsItemsLength === 1;
		const showHeading = !isSingleTimeSingleVariant && !isSingleTime;

		return (
			<RenderOneOf
				positionalConditions={[
					Boolean(isPriceFetchInProgress),
					!isPriceFetchInProgress,
				]}
			>
				<Shimmer />
				<TimeSelectionWrapper
					ref={this.containerRef}
					isSingleTimeSingleTour={
						isSingleTimeSingleVariant || isSingleTime
					}
				>
					<Conditional if={showHeading}>
						<TitleText>
							<Text
								textStyle='heading.medium'
								id='select-time'
								data-qa-marker='pick-a-time'
								className={css({
									fontWeight: 'font.weight.500',
									fontFamily: 'font.family.hd',
									letterSpacing: 'ls.8',
								})}
							>
								{customLabel ?? intl.t('SELECT_PREFERRED_TIME')}
							</Text>
						</TitleText>
					</Conditional>
					<TimeListDropdown
						{...this.props}
						isOpen={this.state.isDropdownOpen}
						onOpen={this.onDropdownOpen}
						onClose={this.onDropdownClose}
						onItemSelect={this.onDropDownItemSelect}
						isUserTriggered={isSelectPageExperimentalFlow?.desktop}
					/>
				</TimeSelectionWrapper>
			</RenderOneOf>
		);
	}
}

const mapStateToProps = (state: any, ownProps: any) => ({
	pricing: getPricing(state, ownProps.id),
	booking: getBooking(state, ownProps.id),
	product: getProduct(state, ownProps.id),
	isPriceFetchInProgress: getPriceFetchingStatus(state, ownProps.id),
});

const mapDispatchToProps = {
	onTimeChange: setBookingTime,
};

const ConnectedTimeList = (ownProps: any) => {
	const stateProps = useAppSelector((state: any) =>
		mapStateToProps(state, ownProps),
	);
	const dispatch = useAppDispatch();
	const dispatchProps = useMemo(() => {
		const b: any = {};
		for (const k of Object.keys(mapDispatchToProps))
			b[k] = (...a: any[]) =>
				dispatch((mapDispatchToProps as any)[k](...a));
		return b;
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [dispatch]);
	return <TimeList {...ownProps} {...stateProps} {...dispatchProps} />;
};

function TimeListWithIntl(
	props: Omit<ComponentProps<typeof ConnectedTimeList>, 'intl'>,
) {
	const intl = useIntlAdapter();
	return <ConnectedTimeList {...props} intl={intl} />;
}

export default TimeListWithIntl;
