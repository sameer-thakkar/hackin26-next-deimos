import React, { RefObject } from 'react';
import { connect } from 'react-redux';
// @ts-expect-error TS(7016): Could not find a declaration file for module 'reac... Remove this comment to see the full error message
import { animateScroll as reactScroll } from 'react-scroll';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import PageLoader from 'Components/common/pageLoader';
import TimeListItem from 'Components/common/timeListItem';

import { trackEvent } from 'Utils/analytics';
import {
	getInventoryType,
	getSchedule,
	validateTimeSelection,
} from 'Utils/bookingFlowUtils';
import { readDateSelection, readTimeSelection } from 'Utils/localStorageUtils';
import { getPriceTag, getStructuredTimeList } from 'Utils/pricingUtils';
import { hasMultipleAvailableVariants } from 'Utils/productUtils';
import { getBooking, getPricing, getProduct } from 'Utils/stateUtils';
import { getOpenCloseTime } from 'Utils/tourUtils';

import { setBookingSlot, setBookingTime } from 'Actions/booking';

import {
	BOOKING_FLOW_TYPE,
	BOOKING_STAGES,
	TOUR_FLOW_TYPE,
} from 'Constants/constants';

const TimeListWrapper = styled.div`
	display: grid;
	grid-row-gap: 0.75rem;
	width: 100%;
`;

const TimeListContainer = styled.div`
	padding-bottom: 3.875rem;
`;

type VerticalTimeListProps = {
	id?: string;
	pricing?: any;
	booking?: any;
	product?: any;
	onTimeChange?: (...args: any[]) => any;
	tour?: any;
	showFrom?: any;
	isSeatmapFlow?: boolean;
	scrollIntoView?: boolean;
	disableDefaultSelection?: boolean;
	changeBookingStage?: any;
};

class VerticalTimeList extends React.Component<VerticalTimeListProps> {
	containerRef: RefObject<HTMLDivElement>;
	timeout: ReturnType<typeof setTimeout> | null = null;

	constructor(props: VerticalTimeListProps) {
		super(props);
		this.containerRef = React.createRef<HTMLDivElement>();
	}

	scrollToCenter = () => {
		const containerEl = (this as any).containerRef.current;
		// @ts-expect-error TS(2339): Property 'shouldAutoScroll' does not exist on type... Remove this comment to see the full error message
		const { shouldAutoScroll } = this.props;
		if (!containerEl || !shouldAutoScroll) return;
		const containerRect = containerEl.getBoundingClientRect();
		const offset = 0;
		const scrollTopDistance = window?.scrollY + containerRect.top;
		const screenCenterDistance = window?.innerHeight / 2;
		const elementHeight = containerRect.height + offset;
		const scrollPosition =
			scrollTopDistance - screenCenterDistance + elementHeight;

		if (elementHeight > 0) reactScroll.scrollTo(scrollPosition);
	};

	componentDidMount() {
		const {
			booking: { selectedTime },
			// @ts-expect-error TS(2339): Property 'shouldAutoScroll' does not exist on type... Remove this comment to see the full error message
			shouldAutoScroll,
			disableDefaultSelection,
		} = this.props;
		this.sendAnalyticsEvent();
		if (!disableDefaultSelection)
			this.selectFirstAvailableTimeSlot(selectedTime);
		if (this.props.scrollIntoView) {
			this.containerRef.current?.scrollIntoView();
		}
		if (shouldAutoScroll) this.scrollToCenter();
	}

	componentDidUpdate(prevProps: VerticalTimeListProps) {
		// We auto select first available time slot if selected date or time changes.
		const {
			booking: {
				selectedDate: currSelDate,
				selectedTourId: currSelTourId,
				selectedTime: curSelectedTime,
			},
		} = this.props;
		const {
			booking: { selectedDate: prevSelDate },
		} = prevProps;
		const timeSlots = this.getTimeSlots();
		const shouldAutoSelectAgain = timeSlots.length === 1;
		if (currSelDate !== prevSelDate) {
			this.sendAnalyticsEvent();
		}

		if (shouldAutoSelectAgain && currSelTourId && currSelDate) {
			this.selectFirstAvailableTimeSlot(curSelectedTime);
		}
	}

	onTimeSlotClick = ({ selectedTimeKey, defaultSelection }: any) => {
		const { id, pricing, onTimeChange, changeBookingStage } = this.props;
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		onTimeChange({
			id,
			time: selectedTimeKey,
			tourId: this.getSelectedTourId(),
			pricing,
			defaultSelection,
		});

		this.timeout = setTimeout(() => {
			changeBookingStage?.(BOOKING_STAGES.PAX_SELECTION);
		}, 350);
	};

	getSelectedTourId = () => this.props.booking?.selectedTourId;

	getSelectedDate = () => this.props.booking?.selectedDate;

	getTimeSlots = () => {
		// TODO: They have to be sorted in such a way that available slots always precede unavailable slots
		const { pricing } = this.props;
		const tourId = this.getSelectedTourId();
		const selectedDate = this.getSelectedDate();
		if (tourId && pricing?.inventoryMap?.[selectedDate]?.[String(tourId)]) {
			return pricing?.inventoryMap?.[selectedDate]?.[String(tourId)];
		}
		return [];
	};

	getTimeSlotHTML() {
		const { id, tour, pricing, booking, product } = this.props;
		const { currency } = pricing;
		const hasSingleVariant = !hasMultipleAvailableVariants(product);
		const { selectedTime } = booking;
		const timeSlots = this.getTimeSlots();

		return timeSlots.map((slot: any, index: any) => {
			const { startTime: slotTimeKey } = slot;
			const { endTime, duration } = getSchedule(tour, slot);
			const isActive = slotTimeKey === selectedTime;
			const priceTag = getPriceTag(slot, currency);
			const inventoryType = getInventoryType(tour);
			const openCloseTime = getOpenCloseTime(
				slotTimeKey,
				endTime,
				inventoryType,
			);

			return (
				<TimeListItem
					tgid={id}
					key={index}
					timeSlot={slotTimeKey}
					isActive={isActive}
					priceTag={priceTag}
					singleTimeSlotMode={timeSlots?.length === 1}
					hasSingleVariant={hasSingleVariant}
					// @ts-expect-error TS(2322): Type '((selectedTimeKey: any) => void) | null' is ... Remove this comment to see the full error message
					onDropDownItemSelect={
						isActive
							? booking?.isExperimentalFlow
								? selectedTimeKey =>
										this.onTimeSlotClick({
											selectedTimeKey,
										})
								: null
							: selectedTimeKey =>
									this.onTimeSlotClick({ selectedTimeKey })
					}
					duration={duration}
					inventoryType={inventoryType}
					openCloseTime={openCloseTime}
					inventory={slot}
					tour={tour}
					isExperimentalCard={booking?.isExperimentalFlow}
				/>
			);
		});
	}

	selectFirstAvailableTimeSlot(selectedTime: any) {
		const { id, pricing } = this.props;
		const selectedTimeSlot = this.getTimeSlots().find(
			(inv: any) =>
				inv?.availability !== 'CLOSED' &&
				inv?.startTime === selectedTime,
		);

		if (selectedTimeSlot) return; // valid selectedTime -> retain selection

		const cachedTime = validateTimeSelection(
			pricing,
			readDateSelection(id),
			readTimeSelection(id),
		);
		const timeSlot = this.getTimeSlots().find(
			(inv: any) => inv?.availability !== 'CLOSED',
		);
		if (timeSlot) {
			this.onTimeSlotClick({
				selectedTimeKey: cachedTime || timeSlot?.startTime,
				defaultSelection: true,
			});
		}
	}

	sendAnalyticsEvent = () => {
		const { id, booking, product, pricing, isSeatmapFlow } = this.props;
		const { selectedDate, selectedTourId } = booking;
		const isMultiVariant = hasMultipleAvailableVariants(product);
		if (selectedDate) {
			const structuredTimeList = getStructuredTimeList(
				this.getTimeSlots(),
				pricing,
				isSeatmapFlow,
			);
			const tourFlowType = isMultiVariant
				? TOUR_FLOW_TYPE.MULTI_TOUR_FLOW
				: TOUR_FLOW_TYPE.SINGLE_TOUR_FLOW;
			const flowType = isSeatmapFlow
				? BOOKING_FLOW_TYPE.SEATMAP
				: tourFlowType;
			trackEvent({
				eventName: 'TimeSlots Viewed',
				tourGroupId: id,
				date: selectedDate,
				tourId: selectedTourId,
				timeSlots: structuredTimeList,
				flowType,
			});
		}
	};

	componentWillUnmount() {
		if (this.timeout) {
			clearTimeout(this.timeout);
		}
	}

	render() {
		const {
			booking: { selectedTourId },
		} = this.props;
		if (!selectedTourId) {
			return <PageLoader />;
		}

		return (
			<TimeListContainer
				ref={(this as any).containerRef}
				className='time-list'
			>
				<TimeListWrapper>{this.getTimeSlotHTML()}</TimeListWrapper>
			</TimeListContainer>
		);
	}
}

const mapStateToProps = (state: any, ownProps: any) => {
	const id = ownProps.id;
	const booking = getBooking(state, id);
	const pricing = getPricing(state, id);
	const { selectedTourId } = booking;
	const tour = pricing?.tourMap?.[`${selectedTourId}`]?.[0];

	return {
		product: getProduct(state, id),
		pricing,
		booking,
		tour,
	};
};

const mapDispatchToProps = (dispatch: any) => ({
	// @ts-expect-error TS(7031): Binding element 'id' implicitly has an 'any' type.
	onTimeChange({ id, time, pricing, tourId, defaultSelection }) {
		dispatch(setBookingTime({ id, time, defaultSelection }));
		dispatch(setBookingSlot({ id, time, pricing, tourId }));
	},
});

const TimeList = connect(mapStateToProps, mapDispatchToProps)(VerticalTimeList);

export default TimeList;
