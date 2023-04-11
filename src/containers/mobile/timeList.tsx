import React from 'react';
import { connect } from 'react-redux';
// @ts-expect-error TS(7016): Could not find a declaration file for module 'reac... Remove this comment to see the full error message
import { animateScroll as reactScroll } from 'react-scroll';
import styled from 'styled-components';

import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import PageLoader from 'Components/common/pageLoader';
import TimeListItem from 'Components/common/timeListItem';

import { trackEvent } from 'Utils/analytics';
import {
	getInventoryType,
	getSchedule,
	isSingleTourProduct,
	validateTimeSelection,
} from 'Utils/bookingFlowUtils';
import { getLocalTimezoneSuffix } from 'Utils/dateUtils';
import { readDateSelection, readTimeSelection } from 'Utils/localStorageUtils';
import { getPriceTag, getStructuredTimeList } from 'Utils/pricingUtils';
import {
	getBooking,
	getPricing,
	isDigitalExperienceCity as isDigitalExperienceCityfromStateUtils,
} from 'Utils/stateUtils';
import { getOpenCloseTime } from 'Utils/tourUtils';

import { setBookingSlot, setBookingTime } from 'Actions/booking';

import { BOOKING_FLOW_TYPE, TOUR_FLOW_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

const TimeListWrapper = styled.div`
	display: grid;
	grid-row-gap: 1.2rem;
	width: 100%;
`;

const TimeListContainer = styled.div`
	padding-bottom: 6.2rem;
`;

type VerticalTimeListProps = {
	id?: string;
	pricing?: any;
	booking?: any;
	onTimeChange?: (...args: any[]) => any;
	tour?: any;
	showFrom?: any;
	isSeatmapFlow?: boolean;
	isDigitalExperienceCity?: boolean;
};

class VerticalTimeList extends React.Component<VerticalTimeListProps> {
	constructor(props: VerticalTimeListProps) {
		super(props);
		(this as any).containerRef = React.createRef();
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
		} = this.props;
		this.sendAnalyticsEvent();
		this.selectFirstAvailableTimeSlot(selectedTime);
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
			booking: {
				selectedDate: prevSelDate,
				selectedTourId: prevSelTourId,
			},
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
		const { id, pricing, onTimeChange } = this.props;
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		onTimeChange({
			id,
			time: selectedTimeKey,
			tourId: this.getSelectedTourId(),
			pricing,
			defaultSelection,
		});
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
		const { tour, pricing, booking } = this.props;
		const { currency, inventoryStructure } = pricing;
		const isSingleTour = isSingleTourProduct(inventoryStructure);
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
					tgid={this.props.id}
					key={index}
					timeSlot={slotTimeKey}
					isActive={isActive}
					priceTag={priceTag}
					singleTimeSlotMode={timeSlots?.length === 1}
					isSingleTour={isSingleTour}
					// @ts-expect-error TS(2322): Type '((selectedTimeKey: any) => void) | null' is ... Remove this comment to see the full error message
					onDropDownItemSelect={
						isActive
							? null
							: selectedTimeKey =>
									this.onTimeSlotClick({ selectedTimeKey })
					}
					duration={duration}
					inventoryType={inventoryType}
					openCloseTime={openCloseTime}
					inventory={slot}
					inventoryStructure={inventoryStructure}
					tour={tour}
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
		const { id, booking, pricing, isSeatmapFlow } = this.props;
		const { selectedDate, selectedTourId } = booking;
		const { inventoryStructure } = pricing;
		const isMultiTour = !isSingleTourProduct(inventoryStructure);
		if (selectedDate) {
			const structuredTimeList = getStructuredTimeList(
				this.getTimeSlots(),
				pricing,
				isSeatmapFlow,
			);
			const tourFlowType = isMultiTour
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

	render() {
		const {
			booking: { selectedTourId },
			isDigitalExperienceCity,
		} = this.props;
		if (!selectedTourId) {
			return <PageLoader />;
		}
		const timezoneSuffix = isDigitalExperienceCity
			? getLocalTimezoneSuffix()
			: '';

		return (
			<TimeListContainer
				ref={(this as any).containerRef}
				className='time-list'
			>
				<Conditional if={isDigitalExperienceCity}>
					<LSpan className='timezone-info'>
						{strings.formatString(
							strings.TIMELIST_TIMEZONE_DISCLAIMER,
							timezoneSuffix,
						)}
					</LSpan>
				</Conditional>
				<TimeListWrapper>{this.getTimeSlotHTML()}</TimeListWrapper>
			</TimeListContainer>
		);
	}
}

const mapStateToProps = (state: any, ownProps: any) => {
	const id = ownProps.id;
	const isDigitalExperienceCity =
		isDigitalExperienceCityfromStateUtils(state);
	const booking = getBooking(state, id);
	const pricing = getPricing(state, id);
	const { selectedTourId } = booking;
	const tour = pricing?.tourMap?.[`${selectedTourId}`]?.[0];
	return {
		pricing,
		booking,
		tour,
		isDigitalExperienceCity,
	};
};

const mapDispatchToProps = (dispatch: any) => ({
	// @ts-expect-error TS(7031): Binding element 'id' implicitly has an 'any' type.
	onTimeChange({ id, time, pricing, tourId, defaultSelection }) {
		// @ts-expect-error TS(2345): Argument of type '{ id: any; time: any; defaultSel... Remove this comment to see the full error message
		dispatch(setBookingTime({ id, time, defaultSelection }));
		dispatch(setBookingSlot({ id, time, pricing, tourId }));
	},
});

const TimeList = connect(mapStateToProps, mapDispatchToProps)(VerticalTimeList);

export default TimeList;
