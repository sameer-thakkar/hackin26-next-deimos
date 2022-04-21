import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import moment from 'moment';
import { withRouter } from 'next/router';
import withCookies from 'HOC/withCookies';
import { getBooking, getCalendarInventories } from 'Utils/stateUtils';
import { trackEvent } from 'Utils/analytics';
import DateButton from 'Components/common/dateButton';
import { setBookingDate } from 'Actions/booking';
/* Comp */
import LSpan from 'Components/common/localizedTags/localizedSpan';
/* Const */
import { strings } from 'Constants/strings';
import { BOOKING_FLOW_TYPE, TOUR_FLOW_TYPE } from 'Constants/constants';
/* Utils */
import {
	handleCachedDateExpiry,
	isSingleTourProduct,
	validateDateSelection,
} from 'Utils/bookingFlowUtils';
import { getDateFromUrl, getLocationObjectFromRouter } from 'Utils/urlUtils';
import { CalendarIconSvg } from 'Assets/svg/mobile/bookingPage';
import { readDateSelection } from 'Utils/localStorageUtils';

const SHOW_MAX_DATES = 14;
const MIN_DATES_FOR_CALENDAR_POPUP = 2;

class HorizontalDateList extends React.Component {
	static getDateStrFromMomentDate(date) {
		return date.format('YYYY-MM-DD');
	}

	static shouldShowMonth(prevDate, currDate) {
		if (!prevDate) return true; // First element always show month
		if (moment(prevDate).month() !== moment(currDate).month()) return true; // Month changed, assuming sorted.
		return false;
	}

	static propTypes = {
		id: PropTypes.string,
		inventoryData: PropTypes.object,
		selectedDate: PropTypes.string,
		onDateChange: PropTypes.func,
		onClickMoreDates: PropTypes.func,
		isCalendarOpen: PropTypes.bool,
		onClickClosestAvailableDate: PropTypes.func,
		isNextAvailableDateClick: PropTypes.bool,
		inventoryStructure: PropTypes.string,
		isSeatMap: PropTypes.bool,
		location: PropTypes.object,
		cookies: PropTypes.object,
	};

	constructor(props) {
		super(props);
		const {
			inventoryData,
			selectedDate,
			onClickMoreDates,
			location,
			isSeatMap,
		} = this.props;
		const toStartDate = this.computeToStartDateFromSelectedDate(
			selectedDate,
		);
		// Calculate dates that acutally should be displayed in horizontal date list
		this.datesToDisplay = this.getDatesToDisplay({ toStartDate });
		// Compute is each date sold out or not to avoid computation
		this.isDateSoldOutMap = this.computeIsDateSoldOutMap();
		// Auto Select First date if available, but only if no date selected
		const { inventoryMap } = inventoryData;
		const firstDateToDisplay = this.computeInitialDateToDisplay(
			this.datesToDisplay,
		);
		const dateFromUrl = getDateFromUrl(location);
		if (inventoryMap?.[firstDateToDisplay] && (!dateFromUrl || isSeatMap)) {
			this.onDateBlockClick({
				selectedDateKey: firstDateToDisplay,
				defaultSelection: true,
			});
			const nextDatesToCheck = this.getDesiredDatesArray(
				MIN_DATES_FOR_CALENDAR_POPUP,
			);
			// open full calendar if auto-selecting future date
			if (!this.showCalendarPopUp(nextDatesToCheck) && !dateFromUrl) {
				onClickMoreDates();
			}
		}
	}

	componentWillUpdate(nextProps) {
		// If the user changed selected date via calendar, we will need to update horizontal list.
		// In the case, list should start with the date selected => date in booking store.
		const currSelectedDate = nextProps.selectedDate;
		const {
			isNextAvailableDateClick,
			onClickClosestAvailableDate,
		} = nextProps;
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
			const datesToDisplay = this.datesToDisplay;
			const index = datesToDisplay.indexOf(currSelectedDate);
			const width = this.dateScroll.scrollWidth;
			this.dateScroll.scrollLeft =
				((index - 1.5) / (datesToDisplay.length + 1)) * width; // To align it to center
		} else if (currSelectedDate && isNextAvailableDateClick) {
			// If after clicking the Next Avaiable date we should make the date center align
			onClickClosestAvailableDate(false);
			const datesToDisplay = this.datesToDisplay;
			const index = datesToDisplay.indexOf(currSelectedDate);
			const width = this.dateScroll.scrollWidth;
			this.dateScroll.scrollLeft =
				((index - 1.5) / (datesToDisplay.length + 1)) * width; // To align it to center
			const bodyNode = document.querySelector('body');
			if (bodyNode)
				bodyNode.scrollIntoView({
					behavior: 'smooth',
					block: 'start',
					inline: 'nearest',
				});
		}
	}

	onDateBlockClick = ({ selectedDateKey, defaultSelection }) => {
		const { pricing, id, onDateChange } = this.props;
		const { inventoryMap } = pricing;
		const invList = inventoryMap?.[selectedDateKey];
		if (!invList) {
			return;
		}
		onDateChange({ id, date: selectedDateKey, defaultSelection });
	};

	onClickMoreDates = () => {
		const { onClickMoreDates } = this.props;
		this.sendAnalyticsEvent();
		if (onClickMoreDates) {
			onClickMoreDates();
		}
	};

	getDateBlocks = () => {
		const { inventoryData, selectedDate } = this.props;
		const dateBlocks = [];
		const datesToDisplay = this.datesToDisplay;
		datesToDisplay.forEach((dateStr, i) => {
			const { inventoryMap } = inventoryData;
			const invList = inventoryMap?.[dateStr];
			const showMonth = HorizontalDateList.shouldShowMonth(
				datesToDisplay[i - 1],
				datesToDisplay[i],
			);
			const isSoldOut = invList
				? this.isDateSoldOutMap?.[dateStr]
				: false;
			dateBlocks.push(
				<DateButton
					id={dateStr}
					key={dateStr}
					date={moment(dateStr)}
					isAvailable={Boolean(invList)}
					isSoldOut={isSoldOut}
					showMonth={showMonth}
					onClick={id =>
						this.onDateBlockClick({ selectedDateKey: id })
					}
					isHighlighted={selectedDate === dateStr}
				/>,
			);
		});
		return dateBlocks;
	};

	getMoreDatesButton() {
		return (
			<div className='more-dates-button-wrapper'>
				<div
					className='more-dates-button'
					onClick={() => this.onClickMoreDates()}
				>
					<CalendarIconSvg />
					<p className='more-dates-button-text'>
						<LSpan>{strings.HORIZONTAL_DATE_LIST.MORE_DATES}</LSpan>
					</p>
				</div>
			</div>
		);
	}

	getDesiredDatesArray = (numberOfDates, startDate = moment()) => {
		const desiredDatesArray = [];
		[...Array(numberOfDates)].forEach((_, i) => {
			const key = startDate.clone().add(i, 'days').format('YYYY-MM-DD');
			desiredDatesArray.push(key);
		});
		return desiredDatesArray;
	};

	getDatesToDisplay = ({ toStartDate }) => {
		// TODO: The naming conv is fucked up repair it
		// Our date list start with day which has first available inventory
		// Or with the date selected in booking
		let startHorizontalListWithDate;
		if (toStartDate) {
			startHorizontalListWithDate = moment(toStartDate);
		} else {
			startHorizontalListWithDate = moment();
		}
		const datesToDisplay = this.getDesiredDatesArray(
			SHOW_MAX_DATES,
			startHorizontalListWithDate,
		);
		// TODO: In these SHOW_MAX_DATES, if more than 4 unavailable, we fuck order and show first seven available.
		return datesToDisplay;
	};

	showCalendarPopUp = dates => {
		const {
			inventoryData: { inventoryMap },
		} = this.props;
		const availabilityForDates = [];
		dates.forEach(date => {
			availabilityForDates.push(
				inventoryMap?.[date]
					? Object.values(inventoryMap?.[date]).find(
							inv => inv?.availability !== 'CLOSED',
					  ) !== undefined
					: false,
			);
		});
		const countUnavailable = [...new Set(availabilityForDates)].map(x => [
			x,
			availabilityForDates.filter(y => y === x).length,
		]);
		return !(
			countUnavailable?.false &&
			countUnavailable?.false === MIN_DATES_FOR_CALENDAR_POPUP
		);
	};

	/* Show more dates button if any available date not in list*/
	shouldShowMoreDatesButton = () => {
		const { inventoryData } = this.props;
		const { sortedInventoryDates, inventoryMap } = inventoryData;
		if (!this.datesToDisplay || !inventoryMap) {
			return false;
		}
		const availableDatesInDisplay = this.datesToDisplay.filter(
			date => !!inventoryMap?.[date],
		);
		return availableDatesInDisplay.length < sortedInventoryDates.length;
	};

	computeIsDateSoldOutMap() {
		const {
			inventoryData: { inventoryMap },
		} = this.props;
		return Object.keys(inventoryMap).map(date => [
			date,
			!Object.values(inventoryMap?.[date]).some(
				inv => inv?.availability !== 'CLOSED',
			),
		]);
	}

	computeInitialDateToDisplay = datesToDisplay => {
		const {
			inventoryData,
			id,
			pricing,
			selectedDate,
			onClickMoreDates,
			location,
		} = this.props;
		const { sortedInventoryDates, inventoryMap } = inventoryData;
		const dateFromUrl = getDateFromUrl(location);
		const firstAvailDate = sortedInventoryDates.find(
			date =>
				Object.values(inventoryMap?.[date]).find(
					inv => inv?.availability !== 'CLOSED',
				) !== undefined,
		);
		const cachedDate = readDateSelection(id);
		const validCachedDate = validateDateSelection(
			inventoryData,
			cachedDate,
		);
		if (cachedDate && !validCachedDate)
			handleCachedDateExpiry(id, cachedDate);
		const dateToDisplay = validCachedDate || firstAvailDate;
		//check if future date inventory is present (After SHOW_MAX_DATES)
		if (
			dateToDisplay &&
			!datesToDisplay.includes(dateToDisplay) &&
			!dateFromUrl
		) {
			if (!selectedDate) {
				this.onDateBlockClick({
					selectedDateKey: dateToDisplay,
					defaultSelection: true,
				});
			}
			onClickMoreDates();
			return null;
		}
		return dateToDisplay ? dateToDisplay : datesToDisplay[0];
	};

	computeToStartDateFromSelectedDate(selectedDate) {
		// If no selected, return nothing.
		if (!selectedDate) {
			return null;
		}
		// Else first date within selected date - 2 days is the start date.
		const { inventoryData } = this.props;
		const { sortedInventoryDates } = inventoryData;
		const toStartDate = moment(selectedDate).subtract(2, 'days');
		if (toStartDate.isAfter(moment(sortedInventoryDates[0]))) {
			return HorizontalDateList.getDateStrFromMomentDate(toStartDate);
		}
		return sortedInventoryDates[0];
	}

	sendAnalyticsEvent = () => {
		const { inventoryStructure, id, isSeatMap } = this.props;
		const isMultiTour = !isSingleTourProduct(inventoryStructure);
		const tourFlowType = isMultiTour
			? TOUR_FLOW_TYPE.MULTI_TOUR_FLOW
			: TOUR_FLOW_TYPE.SINGLE_TOUR_FLOW;
		trackEvent({
			eventName: 'Calendar Viewed',
			'Tour Group ID': id,
			'Calendar Type': 'popup',
			'Flow Type': isSeatMap ? BOOKING_FLOW_TYPE.SEATMAP : tourFlowType,
		});
	};

	render() {
		const { inventoryData } = this.props;
		if (!inventoryData) return <span>No pricing</span>;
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

const mapStateToProps = (state, ownProps) => {
	const { id, router } = ownProps;
	const { query, pathname, asPath } = router;
	const location = getLocationObjectFromRouter(query, pathname, asPath);
	return {
		id,
		inventoryData: getCalendarInventories(state, id),
		selectedDate: getBooking(state, id)?.selectedDate,
		location,
	};
};

const mapDispatchToProps = dispatch => ({
	onDateChange({ id, date, defaultSelection }) {
		dispatch(setBookingDate({ id, date, defaultSelection }));
	},
});

const DateList = withRouter(
	connect(mapStateToProps, mapDispatchToProps)(HorizontalDateList),
);

export default withCookies(DateList);
