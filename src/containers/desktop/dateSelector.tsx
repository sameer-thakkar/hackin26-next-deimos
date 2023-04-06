import React from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import styled from 'styled-components';

import Calendar from 'Containers/common/calendar';

import LSpan from 'Components/common/localizedTags/localizedSpan';

import { CalendarIcon, DownNoTailArrowSvg } from 'Assets/svg/tourListPage';

import { trackDateSelected, trackEvent } from 'Utils/analytics';
import {
	getAnalyticsFlowType,
	handleCachedDateExpiry,
	validateDateSelection,
} from 'Utils/bookingFlowUtils';
import { computeDaysTillExperience, formatUsingDayJS } from 'Utils/dateUtils';
import { readDateSelection } from 'Utils/localStorageUtils';
import { getTourCityCode } from 'Utils/productUtils';
import {
	getBooking,
	getCitiesMap,
	getPricing,
	getProduct,
} from 'Utils/stateUtils';

import { setBookingDate } from 'Actions/booking';

import { BOOKING_FLOW_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

const DateSelectorStyled = styled.div`
	.calendar-main-wrapper {
		right: 0;
		top: 5.2rem;
	}
`;

type DateSelectorElementProps = {
	id?: string;
	selectedDate?: string;
	pricing?: any;
	booking?: any;
	onDateChange?: (...args: any[]) => any;
	isSeatMap?: boolean;
};

type DateSelectorElementState = any;

class DateSelectorElement extends React.PureComponent<
	DateSelectorElementProps,
	DateSelectorElementState
> {
	state = {
		isCalendarOpen: false,
	};

	componentDidMount() {
		(this as any).dropdownArrowSolid = (
			<CalendarIcon className='dropdown-svg' />
		);
		const { selectedDate } = this.props.booking;
		if (!selectedDate) {
			this.setState({
				isCalendarOpen: true,
			});
			this.sendDateSelectorAnalyticsEvent();
		}
	}

	onClickDateSelector = () => {
		this.setState({ isCalendarOpen: !this.state.isCalendarOpen });
		this.sendDateSelectorAnalyticsEvent();
	};

	getBookingCalendarHTML = () => (
		<Calendar
			isSvgCalendar
			id={this.props.id}
			trackDateSelected={this.trackDateSelected}
			onClose={() => this.setState({ isCalendarOpen: false })}
			excludedClassesForClosingCalendar={[
				'date-selection-wrapper',
				'date-selection-button',
				'dropdown-div',
				'dropdown-svg',
			]}
		/>
	);

	trackDateSelected = ({ date, tourId, id }: any) => {
		// @ts-expect-error TS(2339): Property 'citiesMap' does not exist on type 'Reado... Remove this comment to see the full error message
		const { pricing, citiesMap, product } = this.props;
		const timeZone = citiesMap?.[getTourCityCode(product)]?.timeZone;

		// @ts-expect-error TS(2345): Argument of type '{ flowType: string; date: any; t... Remove this comment to see the full error message
		trackDateSelected({
			// @ts-expect-error TS(2554): Expected 2 arguments, but got 1.
			flowType: getAnalyticsFlowType(pricing),
			date,
			tgid: id,
			tourId,
			leadingDays: computeDaysTillExperience(date, timeZone),
		});
	};

	getDateSelector = () => {
		const { isCalendarOpen } = this.state;
		const { isSeatMap } = this.props;
		const { selectedDate } = this.props.booking;
		const selectDateText = isSeatMap
			? strings.BBC_CTA_PICK_DATE
			: strings.BBC_CTA_SELECT_DATE;
		const text = selectedDate
			? formatUsingDayJS(selectedDate, 'ddd, MMM D YYYY')
			: selectDateText;
		return (
			<div
				className='date-selection-wrapper'
				onClick={this.onClickDateSelector}
			>
				<LSpan className='date-selection-button'>{text}</LSpan>
				<div className='dropdown-div'>
					{isSeatMap ? (
						<DownNoTailArrowSvg
							className={`dropdown-svg ${
								isCalendarOpen ? 'open-calendar' : ''
							}`}
						/>
					) : (
						(this as any).dropdownArrowSolid
					)}
				</div>
			</div>
		);
	};

	sendDateSelectorAnalyticsEvent = () => {
		const { booking } = this.props;
		const { id } = booking;
		// Analytics Mobile Events # Calendar Viewed: SeatMap FLOW
		trackEvent({
			eventName: 'Calendar Viewed',
			'Tour Group ID': id,
			'Calendar Type': 'popup',
			'Flow Type': BOOKING_FLOW_TYPE.SEATMAP,
		});
	};

	selectFirstAvailableDate = () => {
		const { id, pricing, onDateChange } = this.props;
		const { sortedInventoryDates } = pricing;
		const cachedDate = readDateSelection(id);
		const validCachedDate = validateDateSelection(pricing, cachedDate);
		if (cachedDate && !validCachedDate)
			handleCachedDateExpiry(id, cachedDate);
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		onDateChange({
			id,
			date: validCachedDate || sortedInventoryDates?.[0],
			defaultSelection: true,
		});
	};

	render() {
		const { isSeatMap } = this.props;
		const { isCalendarOpen } = this.state;
		return (
			<DateSelectorStyled
				className={`date-selector${isSeatMap ? '-seatmap' : ''}`}
			>
				{this.getDateSelector()}
				{isCalendarOpen ? this.getBookingCalendarHTML() : null}
			</DateSelectorStyled>
		);
	}
}

const mapStateToProps = (state: any, ownProps: any) => {
	const id = ownProps.router.query.id;
	return {
		id,
		product: getProduct(state, id),
		booking: getBooking(state, id),
		pricing: getPricing(state, id),
		citiesMap: getCitiesMap(state),
	};
};

const mapDispatchToProps = (dispatch: any) => ({
	// @ts-expect-error TS(7031): Binding element 'id' implicitly has an 'any' type.
	onDateChange({ id, date, defaultSelection }) {
		dispatch(setBookingDate({ id, date, defaultSelection }));
	},
});

const dateSelector = withRouter(
	connect(mapStateToProps, mapDispatchToProps)(DateSelectorElement),
);

export default dateSelector;
