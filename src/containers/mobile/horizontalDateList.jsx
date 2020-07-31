import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { List } from 'immutable';
import moment from 'moment';
import { withRouter } from 'next/router';
import withCookies from 'HOC/withCookies';
import StateUtils from 'Utils/stateUtils';
import { trackEvent } from 'Utils/analytics';
import DateButton from 'Components/mobile/dateButton';
import { setBookingDate } from 'Actions/booking';
import EmbedSvg from 'Components/common/embedSVG';
/* Comp */
import LSpan from 'Components/common/localizedTags/localizedSpan';
/* Const */
import { strings } from 'Constants/strings';
import { BOOKING_FLOW_TYPE, VARIANT_FLOW_TYPE } from 'Constants/constants';
/* Utils */
import * as BookingFlowUtils from 'Utils/bookingFlowUtils';
import { getDateFromUrl, getLocationObjectFromRouter } from 'Utils/urlUtils';

const SHOW_MAX_DATES = 14;
const MIN_DATES_FOR_CALENDAR_POPUP = 2;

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
		isCalendarOpen: PropTypes.bool,
		onClickNextAvailableDate: PropTypes.func,
		isNextAvailableDateClick: PropTypes.bool,
		inventoryStructure: PropTypes.string.isRequired,
		isSeatMap: PropTypes.bool,
		location: PropTypes.object.isRequired,
		cookies: PropTypes.object.isRequired,
	};

	constructor(props) {
		super(props);
		const {
			pricing,
			selectedDate,
			onClickMoreDates,
			location,
			isSeatMap
		} = this.props;
		const toStartDate = this.computeToStartDateFromSelectedDate(
			this.props.selectedDate,
		);
		// Calculate dates that acutally should be displayed in horizontal date list
		this.datesToDisplay = this.getDatesToDisplay({ toStartDate });
		// Compute is each date sold out or not to avoid computation
		this.isDateSoldOutMap = this.computeIsDateSoldOutMap();
		// Auto Select First date if available, but only if no date selected
		const { inventoryMap } = pricing;
		const firstDateToDisplay = this.computeInitialDateToDisplay(
			this.datesToDisplay,
		);
		if (inventoryMap.get(firstDateToDisplay) && (!selectedDate || isSeatMap) ) {
			this.onDateBlockClick(firstDateToDisplay);
			const nextDatesToCheck = this.getDesiredDatesArray(
				MIN_DATES_FOR_CALENDAR_POPUP,
			);
			const dateFromUrl = getDateFromUrl(location);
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
			onClickNextAvailableDate,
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
			const datesToDisplay = this.datesToDisplay.toArray();
			const index = datesToDisplay.indexOf(currSelectedDate);
			const width = this.dateScroll.scrollWidth;
			this.dateScroll.scrollLeft =
				((index - 1.5) / (datesToDisplay.length + 1)) * width; // To align it to center
		} else if (currSelectedDate && isNextAvailableDateClick) {
			// If after clicking the Next Avaiable date we should make the date center align
			onClickNextAvailableDate(false);
			const datesToDisplay = this.datesToDisplay.toArray();
			const index = datesToDisplay.indexOf(currSelectedDate);
			const width = this.dateScroll.scrollWidth;
			this.dateScroll.scrollLeft =
				((index - 1.5) / (datesToDisplay.length + 1)) * width; // To align it to center
			const scrollElem = document.querySelector('#app');
			scrollElem.scrollIntoView({
				behavior: 'smooth',
				block: 'start',
				inline: 'nearest',
			});
		}
	}

	onDateBlockClick = key => {
		const { pricing, id, onDateChange } = this.props;
		const { inventoryMap } = pricing;
		const invList = inventoryMap.get(key);
		if (!invList) {
			return;
		}
		onDateChange({ id, date: key });
	};

	onClickMoreDates = () => {
		const { onClickMoreDates } = this.props;
		this.sendAnalyticsEvent();
		if (onClickMoreDates) {
			onClickMoreDates();
		}
	};

	getDateBlocks = () => {
		const { pricing, selectedDate } = this.props;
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
		return (
			<div className='more-dates-button-wrapper'>
				<div
					className='more-dates-button'
					onClick={() => this.onClickMoreDates()}
				>
					<EmbedSvg
						path={this.moreDatesSVG}
						symbolID='calendar-icon'
					/>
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
		return new List(datesToDisplay);
	};

	showCalendarPopUp = dates => {
		const {
			pricing: { inventoryMap },
		} = this.props;
		const availabilityForDates = [];
		dates.forEach(date => {
			availabilityForDates.push(
				inventoryMap.get(date)
					? inventoryMap
							.get(date)
							.find(
								inv => inv.get('availability') !== 'CLOSED',
							) !== undefined
					: false,
			);
		});
		const countUnavailable = new Map(
			[...new Set(availabilityForDates)].map(x => [
				x,
				availabilityForDates.filter(y => y === x).length,
			]),
		);
		return !(
			countUnavailable.get(false) &&
			countUnavailable.get(false) === MIN_DATES_FOR_CALENDAR_POPUP
		);
	};

	/* Show more dates button if any available date not in list*/
	shouldShowMoreDatesButton = () => {
		const { pricing } = this.props;
		const { sortedInventoryDates, inventoryMap } = pricing;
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

	computeInitialDateToDisplay = datesToDisplay => {
		const {
			pricing,
			selectedDate,
			onClickMoreDates,
			location,
		} = this.props;
		const { sortedInventoryDates, inventoryMap } = pricing;
		const dateFromUrl = getDateFromUrl(location);
		const firstAvailDate = sortedInventoryDates.find(
			date =>
				inventoryMap
					.get(date)
					.find(inv => inv.get('availability') !== 'CLOSED') !==
				undefined,
		);
		//check if future date inventory is present (After SHOW_MAX_DATES)
		if (
			firstAvailDate &&
			!datesToDisplay.includes(firstAvailDate) &&
			!dateFromUrl
		) {
			if (!selectedDate) {
				this.onDateBlockClick(firstAvailDate);
			}
			onClickMoreDates();
			return null;
		}
		return datesToDisplay.get(
			firstAvailDate ? datesToDisplay.indexOf(firstAvailDate) : 0,
		);
	};

	computeToStartDateFromSelectedDate(selectedDate) {
		// If no selected, return nothing.
		if (!selectedDate) {
			return null;
		}
		// Else first date within selected date - 2 days is the start date.
		const { pricing } = this.props;
		const { sortedInventoryDates } = pricing;
		const toStartDate = moment(selectedDate).subtract(2, 'days');
		if (toStartDate.isAfter(moment(sortedInventoryDates[0]))) {
			return HorizontalDateList.getDateStrFromMomentDate(toStartDate);
		}
		return sortedInventoryDates[0];
	}

	sendAnalyticsEvent = () => {
		const { inventoryStructure, id, isSeatMap } = this.props;
		const isMultiVariant = !BookingFlowUtils.isSingleVariantProduct(
			inventoryStructure,
		);
		const variantFLowType = isMultiVariant
			? VARIANT_FLOW_TYPE.MULTI_VARIANT_FLOW
			: VARIANT_FLOW_TYPE.SINGLE_VARIANT_FLOW;
		// Analytics Mobile Events # Calendar Viewed: VARIANT FLOW
		trackEvent({
			eventName: 'Calendar Viewed',
			'Tour Group ID': id,
			'Calendar Type': 'popup',
			'Flow Type': isSeatMap
				? BOOKING_FLOW_TYPE.SEATMAP
				: variantFLowType,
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

const mapStateToProps = (state, ownProps) => {
	const {id, router} = ownProps;
	const {query, pathname, asPath} = router;
	const location = getLocationObjectFromRouter(query, pathname, asPath);
	return ({
		id,
		pricing: StateUtils.getPricing(state, id),
		selectedDate: StateUtils.getBooking(state, id).get('selectedDate'),
		location
	});
};

const mapDispatchToProps = dispatch => ({
	onDateChange({ id, date }) {
		dispatch(setBookingDate({ id, date }));
	},
});

const DateList = withRouter(
	connect(mapStateToProps, mapDispatchToProps)(HorizontalDateList),
);

export default withCookies(DateList);
