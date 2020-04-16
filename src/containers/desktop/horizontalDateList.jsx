import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { List } from 'immutable';
import moment from 'moment';
import { Cookies, withCookies } from 'react-cookie';
/* Utils */
import PlatformUtils from 'Utils/platformUtils';
import StateUtils from 'Utils/stateUtils';
import Analytics from 'Utils/analytics';
/* Actions */
import { setBookingDate } from 'Actions/booking';
/* Comp */
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
import EmbedSvg from 'Components/core/common/embedSVG';
import DateButton from 'Components/mobile/dateButton';
/* Const */
import { strings } from 'Constants/strings';
import { VARIANT_FLOW_TYPE } from 'Constants/constants';
import * as BookingFlowUtils from 'Utils/bookingFlowUtils';
import DualMonthCalendar from './dualMonthBookingCalendar';
import Conditional from 'Components/core/common/conditional';

const SHOW_MAX_DATES = 7;

class HorizontalDateList extends React.PureComponent {
	static getDateStrFromMomentDate(date) {
		return date.format('YYYY-MM-DD');
	}

	static shouldShowMonth(prevDate, currDate) {
		if (!prevDate) return true; // First element always show month
		if (moment(prevDate).month() !== moment(currDate).month()) return true; // Month changed, assuming sorted.
		return false;
	}

	static propTypes = {
		id: PropTypes.string.isRequired,
		pricing: PropTypes.object.isRequired,
		selectedDate: PropTypes.string,
		onDateChange: PropTypes.func.isRequired,
		onClickMoreDates: PropTypes.func,
		onClose: PropTypes.func,
		isCalendarOpen: PropTypes.bool,
		cookies: PropTypes.instanceOf(Cookies).isRequired,
	};

	constructor(props) {
		super(props);
		const { selectedDate, pricing, onClickMoreDates } = this.props;
		const toStartDate = this.computeToStartDateFromSelectedDate(
			selectedDate,
		);
		// Calculate dates that acutally should be displayed in horizontal date list
		this.datesToDisplay = this.getDatesToDisplay({ toStartDate });

		// Compute is each date sold out or not to avoid computation
		this.isDateSoldOutMap = this.computeIsDateSoldOutMap();
		// Auto Select First date if available, but only if no date selected
		const { inventoryMap } = pricing;
		const firstDateToDisplay = this.datesToDisplay.get(0);
		// Hack for opening calendar on Desktop for specific TGIDs
		if (inventoryMap.get(firstDateToDisplay) && !selectedDate) {
			this.onDateBlockClick(firstDateToDisplay);
			// open full calendar if auto-selecting future date
			if (
				!PlatformUtils.isDesktop() &&
				!moment(firstDateToDisplay).isSame(moment(), 'day')
			) {
				onClickMoreDates();
			}
		}
	}

	componentDidMount() {
		const { selectedDate, pricing, onClickMoreDates } = this.props;
		const toStartDate = this.computeToStartDateFromSelectedDate(
			this.props.selectedDate,
		);

		// Calculate dates that acutally should be displayed in horizontal date list
		this.datesToDisplay = this.getDatesToDisplay({ toStartDate });

		// Compute is each date sold out or not to avoid computation
		this.isDateSoldOutMap = this.computeIsDateSoldOutMap();
		// Auto Select First date if available, but only if no date selected
		const { inventoryMap } = pricing;
		const firstDateToDisplay = this.datesToDisplay.get(0);
		// Hack for opening calendar on Desktop for specific TGIDs
		if (inventoryMap.get(firstDateToDisplay) && !selectedDate) {
			this.onDateBlockClick(firstDateToDisplay);
			// open full calendar if auto-selecting future date
			if (
				!PlatformUtils.isDesktop() &&
				!moment(firstDateToDisplay).isSame(moment(), 'day')
			) {
				onClickMoreDates();
			}
		}
	}

	componentWillUpdate(nextProps) {
		// If the user changed selected date via calendar, we will need to update horizontal list.
		// In the case, list should start with the date selected => date in booking store.
		const currSelectedDate = nextProps.selectedDate;
		if (
			currSelectedDate &&
			this.datesToDisplay &&
			!this.datesToDisplay.find(date => date === currSelectedDate)
		) {
			const toStartDate = this.computeToStartDateFromSelectedDate(
				nextProps.selectedDate,
			);
			this.datesToDisplay = this.getDatesToDisplay({ toStartDate });
			this.dateScroll.scrollLeft = 0;
		} else if (!nextProps.isCalendarOpen && this.props.isCalendarOpen) {
			const datesToDisplay = this.datesToDisplay.toArray();
			const index = datesToDisplay.indexOf(currSelectedDate);
			const width = this.dateScroll.scrollWidth;
			this.dateScroll.scrollLeft =
				((index - 1.5) / (datesToDisplay.length + 1)) * width; // To align it to center
		}
	}

	onDateBlockClick = key => {
		const { id, pricing, onDateChange } = this.props;
		const { inventoryMap } = pricing;
		const invList = inventoryMap.get(key);
		if (!invList) {
			return;
		}
		onDateChange({ id, date: key });
	};

	onClickMoreDates = () => {
		const { onClickMoreDates } = this.props;
		if (onClickMoreDates) {
			this.sendAnalyticsEvent();
			onClickMoreDates();
		}
	};

	getDateBlocks = () => {
		const { selectedDate, pricing } = this.props;
		const dateBlocks = [];
		const datesToDisplay = this.datesToDisplay.toArray();
		datesToDisplay.forEach((dateStr, i) => {
			const { inventoryMap } = pricing;
			const invList = inventoryMap.get(dateStr);
			const showMonth = HorizontalDateList.shouldShowMonth(
				datesToDisplay[i - 1],
				datesToDisplay[i],
			);
			const isSoldOut = invList
				? this.isDateSoldOutMap.get(dateStr)
				: false;
			dateBlocks.push(
				<DateButton
					id={dateStr}
					key={dateStr}
					date={moment(dateStr)}
					isAvailable={Boolean(invList)}
					isSoldOut={isSoldOut}
					showMonth={showMonth}
					onClick={id => this.onDateBlockClick(id)}
					isHighlighted={selectedDate === dateStr}
				/>,
			);
		});
		return dateBlocks;
	};

	getMoreDatesButton() {
		const { id, isCalendarOpen, onClose, onClickMoreDates } = this.props;
		return (
			<div className='more-dates-button-wrapper'>
				<div className='more-dates-button' onClick={onClickMoreDates}>
					<EmbedSvg
						path={this.moreDatesSVG}
						symbolID='calendar-icon'
					/>
					<p className='more-dates-button-text'>
						<LSpan>{strings.HORIZONTAL_DATE_LIST.MORE_DATES}</LSpan>
					</p>
				</div>
				<Conditional if={isCalendarOpen}>
					<DualMonthCalendar
						shouldScrollIntoView
						id={id}
						onClose={onClose}
						excludedClassesForClosingCalendar={[
							'more-dates-button',
							'more-dates-button-wrapper',
							'more-dates-button-text',
						]}
					/>
				</Conditional>
			</div>
		);
	}

	getDatesToDisplay = ({ toStartDate }) => {
		// TODO: The naming conv is fucked up repair it
		// Our date list start with day which has first available inventory
		// Or with the date selected in booking
		let startHorizontalListWithDate;
		if (toStartDate) {
			startHorizontalListWithDate = moment(toStartDate);
		} else {
			const { sortedInventoryDates, inventoryMap } = this.props.pricing;
			const firstAvailDate = sortedInventoryDates.find(
				date =>
					inventoryMap
						.get(date)
						.find(inv => inv.get('availability') !== 'CLOSED') !==
					'undefined',
			);
			// If no date available, let firstAvail Date be today.
			startHorizontalListWithDate = firstAvailDate
				? moment(firstAvailDate)
				: moment();
		}
		const datesToDisplay = [];
		[...Array(SHOW_MAX_DATES)].forEach((_, i) => {
			const key = startHorizontalListWithDate
				.clone()
				.add(i, 'days')
				.format('YYYY-MM-DD');
			datesToDisplay.push(key);
		});

		// TODO: In these SHOW_MAX_DATES, if more than 4 unavailable, we fuck order and show first seven available.
		return new List(datesToDisplay);
	};

	/* Show more dates button if any available date not in list*/
	shouldShowMoreDatesButton = () => {
		const { sortedInventoryDates, inventoryMap } = this.props.pricing;
		if (!this.datesToDisplay || !inventoryMap) {
			return false;
		}
		const availableDatesInDisplay = this.datesToDisplay.filter(
			date => !!inventoryMap.get(date),
		);
		return availableDatesInDisplay.size < sortedInventoryDates.size;
	};

	computeIsDateSoldOutMap() {
		const {
			pricing: { inventoryMap },
		} = this.props;
		return new Map(
			inventoryMap
				.keySeq()
				.map(date => [
					date,
					!inventoryMap
						.get(date)
						.some(inv => inv.get('availability') !== 'CLOSED'),
				]),
		);
	}

	computeToStartDateFromSelectedDate(selectedDate) {
		// If no selected, return nothing.
		if (!selectedDate) {
			return null;
		}
		// Else first date within selected date - 2 days is the start date.
		const {
			pricing: { sortedInventoryDates },
		} = this.props;
		const toStartDate = moment(selectedDate).subtract(2, 'days');
		if (toStartDate.isAfter(moment(sortedInventoryDates[0]))) {
			return HorizontalDateList.getDateStrFromMomentDate(toStartDate);
		}
		return sortedInventoryDates[0];
	}

	sendAnalyticsEvent = () => {
		const {
			id,
			pricing: { inventoryStructure },
		} = this.props;
		const isMultiVariant = !BookingFlowUtils.isSingleVariantProduct(
			inventoryStructure,
		);
		// Analytics Desktop Events # Calendar Viewed
		Analytics.trackEvent({
			eventName: 'Calendar Viewed',
			tourGroupId: id,
			calendarType: 'popup',
			flowType: isMultiVariant
				? VARIANT_FLOW_TYPE.MULTI_VARIANT_FLOW
				: VARIANT_FLOW_TYPE.SINGLE_VARIANT_FLOW,
		});
	};

	moreDatesSVG = require('Static/svg/mobile/booking-page.svg');

	render() {
		const { pricing } = this.props;
		if (!pricing) return <span>No pricing</span>;
		return (
			<div
				className='date-list-wrapper'
				ref={node => {
					this.dateScroll = node;
				}}
			>
				<div className='date-list-container'>
					{this.getDateBlocks()}
					{this.shouldShowMoreDatesButton()
						? this.getMoreDatesButton()
						: null}
				</div>
			</div>
		);
	}
}

const mapStateToProps = (state, ownProps) => ({
	id: ownProps.id,
	pricing: StateUtils.getPricing(state, ownProps.id),
	selectedDate: StateUtils.getBooking(state, ownProps.id).get('selectedDate'),
});

const mapDispatchToProps = dispatch => ({
	onDateChange({ id, date }) {
		dispatch(setBookingDate({ id, date }));
	},
});

const DateList = connect(
	mapStateToProps,
	mapDispatchToProps,
)(HorizontalDateList);

export default withCookies(DateList);
