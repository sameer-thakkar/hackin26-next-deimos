import React from 'react';
import styled from 'styled-components';
import Router, { withRouter } from 'next/router';
import { connect } from 'react-redux';
import { OrderedMap } from 'immutable';
import moment from 'moment';
import {
	getBooking,
	getCurrentPage,
	getInventoryMap,
	getPricing,
	getProduct,
	getSelectedDate,
} from 'Utils/stateUtils';
import { format, formatInMonthTitleFormat } from 'Utils/dateUtils';
import { formatPrice } from 'Utils/gen';
import { routeToBookingFlow } from 'Utils/bookingFlowUtils';
import requestAnimFrame from 'Utils/requestAnimFrameShimLayer';
import { setBookingDate, setBookingTime } from 'Actions/booking';
import DateBig from 'Components/common/dateBig';
import DatePickerBigBase from 'Components/common/datePickerBig';
import Loader from 'Components/common/pageLoader';
import enhanceWithClickOutside from 'Components/common/outsideClickHoc';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import ValidityStrip from 'Components/common/validityStrip';
import { PAGE_TYPE } from 'Constants/constants';
import { LeftArrowSvg } from 'Assets/svg/productPage';
import classNames from 'classnames';

const Calendar = styled.div`
	display: grid;
`;

const CalendarContainer = styled.div`
	display: flex;
	.booking-calendar-wrapper-dual-month {
		${({ hasValidityStrip }) =>
			hasValidityStrip
				? `
			padding-bottom: 0;
		`
				: ``};
	}
`;

const MonthScrollDir = { LEFT: -1, RIGHT: +1 };

class BookingCalendarPopup extends DatePickerBigBase {
	componentDidMount() {
		const { inventoryMap, shouldScrollIntoView } = this.props;
		if (inventoryMap) {
			this.computeMonthDateMap();
		}
		if (shouldScrollIntoView) {
			requestAnimFrame(() => {
				const elem = this.selfRef.current;
				// elem.scrollIntoView({ behavior: 'smooth', block: 'center' });
			});
		}
	}

	componentDidUpdate(prevProps) {
		const { inventoryMap } = this.props;
		const { inventoryMap: prevInventoryMap } = prevProps;
		if (inventoryMap !== prevInventoryMap) {
			this.computeMonthDateMap();
		}
	}

	computeMonthDateMap() {
		this.computeMinInventoryMap();
		this.monthDateMap = new OrderedMap(
			this.getDateLists().map(item => [item.name, item.dates]),
		);
		if (this.props.selectedDate) {
			const currentVisibleMonth = formatInMonthTitleFormat(
				this.props.selectedDate,
			);
			let currMonthIndex = this.monthDateMap
				.keySeq()
				.findIndex(x => x === currentVisibleMonth);
			let nextVisibleMonthIndex =
				currMonthIndex >= this.monthDateMap.size - 1
					? null
					: currMonthIndex + 1;
			//If users selects last month, show nextMonth as currentMonth
			if (nextVisibleMonthIndex === null && this.monthDateMap.size > 1) {
				currMonthIndex -= 1;
				nextVisibleMonthIndex = this.monthDateMap.size - 1;
			}
			this.setState({
				currVisibleMonth:
					currMonthIndex || currMonthIndex === 0
						? this.monthDateMap.keySeq().toArray()[currMonthIndex]
						: null,
				nextVisibleMonth: nextVisibleMonthIndex
					? this.monthDateMap.keySeq().toArray()[
							nextVisibleMonthIndex
					  ]
					: null,
			});
		} else {
			this.setState({
				currVisibleMonth: this.monthDateMap.keySeq().first(),
				nextVisibleMonth: this.monthDateMap.keySeq().toArray()[1],
			});
		}
	}

	contains(target) {
		this.base.contains(target);
	}

	getFirstAvailableTimeKey = timeInventoryMap =>
		timeInventoryMap
			.valueSeq()
			.flatten(true)
			.groupBy(inv => inv.get('startTime'))
			.keySeq()
			.get(0);

	onDateSelected = dateString => {
		const {
			pricing,
			booking,
			useGetTicketsClicked,
			isGetTicketsClicked,
			onDateSelected,
			onTimeSelected,
			onClose,
			currentPage,
			router,
		} = this.props;
		const { id } = booking;
		const timeInventoryMap = pricing.getIn(['inventoryMap', dateString]);
		const changeQuery = currentPage === PAGE_TYPE.BOOKING;
		onDateSelected({ id, date: dateString }, changeQuery);
		// set the first available date on date change
		onTimeSelected(
			{
				id,
				time: this.getFirstAvailableTimeKey(timeInventoryMap),
			},
			changeQuery,
		);
		onClose();

		// Automatically move to next page
		if (useGetTicketsClicked && isGetTicketsClicked) {
			// NOTE: setting selectedDate explicitly since booking object doesn't update via mapStateToProps
			routeToBookingFlow(
				id,
				pricing,
				booking.set('selectedDate', dateString),
				{
					lang: router.query.lang,
				},
			);
		}
	};

	getCalendarHTML = isSecondMonth => {
		const { currVisibleMonth, nextVisibleMonth } = this.state;
		const monthDivs = this.getMonthDiv(currVisibleMonth);
		const nextMonthDivs = this.getMonthDiv(nextVisibleMonth);
		return (
			<div className='date-picker-big-dual-month'>
				<div className='date-picker'>
					{isSecondMonth ? nextMonthDivs : monthDivs}
				</div>
			</div>
		);
	};

	getDaysDiv = () => {
		const dayInitials = moment.weekdaysMin();
		const divArray = dayInitials.map((day, index) => (
			<div className='day-wrapper' key={index}>
				<LSpan>{day}</LSpan>
			</div>
		));
		return (
			<div className='day-list-container-dual-month'>
				<div className='day-list first-mont'>{divArray}</div>
			</div>
		);
	};

	onClickDateBig = (priceTag, date) => {
		const { selectedDate, onClose } = this.props;
		const selectedDateAsString = String(selectedDate);
		const fullDateAsString = format(date, 'yyyy-mm-dd');
		if (selectedDateAsString === fullDateAsString) {
			onClose();
		} else if (priceTag) {
			this.onDateSelected(fullDateAsString);
		}
	};

	getDateComp = (date, priceTag, key) => {
		const { selectedDate } = this.props;
		let displayPrice;
		let displayCurrency;
		if (priceTag) {
			const { price, currency } = priceTag;
			displayPrice = price;
			displayCurrency = currency;
		}
		const selectedDateAsString = String(selectedDate);
		const fullDateAsString = format(date, 'yyyy-mm-dd');
		return (
			<DateBig
				isAvailable={Boolean(priceTag)}
				dateAsString={String(date.getDate())}
				price={displayPrice}
				currency={displayCurrency}
				onClick={() => this.onClickDateBig(priceTag, date)}
				isEmpty={false}
				key={key}
				isSeatMap={true}
				fullDate={fullDateAsString}
				selectedDate={selectedDateAsString}
			/>
		);
	};

	getMonthDiv(month) {
		return (
			<div className='month-list' key={month}>
				<div className='month-wrapper'>
					<div className='date-list'>
						{this.monthDateMap.get(month)}
					</div>
				</div>
			</div>
		);
	}

	onMonthChange = direction => {
		const { nextVisibleMonth, currVisibleMonth } = this.state;
		const availMonths = this.monthDateMap.keySeq();
		const currIndex = availMonths.findIndex(x => x === currVisibleMonth);
		const nextIndex = nextVisibleMonth
			? availMonths.findIndex(x => x === nextVisibleMonth)
			: null;
		if (currIndex < 0 || currIndex >= availMonths.size) {
			return;
		}
		this.setState({
			currVisibleMonth: availMonths.get(currIndex + direction),
			nextVisibleMonth: nextIndex
				? availMonths.get(nextIndex + direction)
				: null,
		});
	};

	getMonthHead = isSecondMonth => {
		// TODO: Adjust arrows here
		const { nextVisibleMonth, currVisibleMonth } = this.state;
		const currMonthIndex = this.monthDateMap
			.keySeq()
			.findIndex(x => x === currVisibleMonth);
		const leftButton = !isSecondMonth ? (
			<div
				className='scroll-left'
				onClick={() => this.onMonthChange(MonthScrollDir.LEFT)}
			>
				<LeftArrowSvg />
			</div>
		) : null;
		const rightButton = isSecondMonth ? (
			<div
				className='scroll-right'
				onClick={() => this.onMonthChange(MonthScrollDir.RIGHT)}
			>
				<LeftArrowSvg />
			</div>
		) : null;
		return (
			<div className='month-title'>
				{currMonthIndex <= 0 ? null : leftButton}
				{!isSecondMonth ? (
					<span className='monthName first'>{currVisibleMonth}</span>
				) : null}
				{nextVisibleMonth && isSecondMonth ? (
					<span className='monthName second'>{nextVisibleMonth}</span>
				) : null}
				{currMonthIndex >= this.monthDateMap.size - 2
					? null
					: rightButton}
			</div>
		);
	};

	getCalendarLoaderView = () => (
		<div
			className='booking-calendar-container-dual-month'
			onClick={e => this.onOutsideClick(e)}
		>
			<div className='booking-calendar-wrapper-dual-month'>
				<Loader />
			</div>
		</div>
	);

	onOutsideClick = e => {
		if (e.target.className === 'booking-calendar-container-dual-month') {
			this.props.onClose();
		}
	};

	// enhance with Click Outside
	handleClickOutside = e => {
		const { excludedClassesForClosingCalendar, onClose } = this.props;
		if (
			!excludedClassesForClosingCalendar.includes(
				e.target.getAttribute('class'),
			)
		) {
			onClose();
		}
	};

	getValidityStrip = validity => {
		const { currentPage } = this.props;
		if (validity && currentPage !== PAGE_TYPE.BOOKING)
			return <ValidityStrip validity={validity} />;
	};

	selfRef = React.createRef();

	render() {
		if (!this.monthDateMap) {
			return this.getCalendarLoaderView();
		}
		const bookingCalendarClass = classNames({
			'booking-calendar-container-dual-month': true,
			'single-month': this.monthDateMap.size === 1,
		});
		const {
			product: { validity },
		} = this.props;
		return (
			<div
				className={bookingCalendarClass}
				onClick={e => this.onOutsideClick(e)}
			>
				<Calendar>
					<CalendarContainer hasValidityStrip={!!validity}>
						<div
							className='booking-calendar-wrapper-dual-month first-month notranslate'
							ref={this.selfRef}
						>
							<div className='top-bar'>
								{this.getMonthHead(false)}
								{this.getDaysDiv()}
							</div>
							{this.getCalendarHTML(false)}
						</div>
						<div className='booking-calendar-wrapper-dual-month next-month notranslate'>
							<div className='top-bar'>
								{this.getMonthHead(true)}
								{this.getDaysDiv()}
							</div>
							{this.getCalendarHTML(true)}
						</div>
					</CalendarContainer>
					{this.getValidityStrip(validity)}
				</Calendar>
			</div>
		);
	}
}

const mapStateToProps = (state, ownProps) => {
	const { id } = ownProps;
	return {
		product: getProduct(state, id) || {},
		pricing: getPricing(state, id),
		booking: getBooking(state, id),
		inventoryMap: getPricing(state, id) ? getInventoryMap(state, id) : null,
		selectedDate: getSelectedDate(state, id),
		currentPage: getCurrentPage(state),
	};
};

const mapDispatchToProps = dispatch => ({
	onDateSelected({ id, date }, changeQuery) {
		dispatch(setBookingDate({ id, date }, changeQuery));
	},
	onTimeSelected({ id, time }, changeQuery) {
		dispatch(setBookingTime({ id, time }, changeQuery));
	},
});

const DualMonthCalendar = withRouter(
	connect(
		mapStateToProps,
		mapDispatchToProps,
	)(enhanceWithClickOutside(BookingCalendarPopup)),
);
export default DualMonthCalendar;
