import React from 'react';
import { withRouter } from 'next/router';
import { connect } from 'react-redux';
import { fromJS, OrderedMap } from 'immutable';
import moment from 'moment';
import styled from 'styled-components';

import DateBig from './dateBig';
import DatePickerBigBase from 'Components/common/productPageRevamped/datePickerBig';
import Loader from 'Components/common/pageLoader';
import enhanceWithClickOutside from 'Components/common/outsideClickHoc';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import ValidityStrip from 'Components/common/productPageRevamped/validityStrip';

import { setBookingDate, setBookingTime } from 'Actions/booking';
import {
	getBooking,
	getCurrentPage,
	getInventoryMap,
	getPricing,
	getProduct,
	getSandboxID,
	getSelectedDate,
} from 'Utils/stateUtils';
import {
	getCancellationTextFromHTML,
	showFlexiCancellationIfExists,
} from 'Utils/productUtils';
import { format, formatInMonthTitleFormat } from 'Utils/dateUtils';
import { formatPrice } from 'Utils/gen';
import { routeToBookingFlow } from 'Utils/bookingFlowUtils';
import requestAnimFrame from 'Utils/requestAnimFrameShimLayer';

import { RightArrowSvgThicker } from 'Assets/svg/productPage';
import { COOKIE, PAGE_TYPE } from 'Constants/constants';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';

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

const CalendarContainerDualMonth = styled.div`
	top: auto;
	left: auto;
	right: 1.75em;
	min-height: 30em;
	display: flex;
	justify-content: center;
	position: absolute;
	background: none;
	z-index: 999;
	background: white;
	border-radius: 0.8em;
	box-shadow: 0px -1px 2px rgba(0, 0, 0, 0.08),
		0px 4px 8px rgba(0, 0, 0, 0.12);
	min-height: 30em;

	&.single-month {
		.first-month {
			min-width: 41em;
		}

		.next-month {
			display: none;
		}
	}

	.page-loader {
		max-height: 30rem;
		.loader-text {
			font-family: ${fonts.HALYARD_TEXT};
			font-size: 2.1rem;
		}
	}
`;

const CalendarWrapperDualMonth = styled.div`
	display: flex;
	flex-direction: column;
	width: 27vw;
	z-index: 9999;

	&.first-month {
	}
	&.next-month {
	}
`;

const TopBar = styled.div`
	display: flex;
	flex-direction: column;

	.day-list-container-dual-month {
		.day-list {
			display: flex;
			margin-top: 1.78em;
			.day-wrapper {
				text-align: center;
				width: 14.28%;
				span {
					font-size: 1.34em;
					line-height: 1.25em;
					font-weight: ${fonts.FONT_WEIGHT.MEDIUM};
					color: ${colors.GREY['44']};
				}
			}
		}
	}
`;

const MonthTitle = styled.div`
	border-radius: 0.8rem 0 0 0;
	background-color: ${colors.GREY.F8} !important;
	height: 4.8rem;

	padding: 1.2rem;
	background: none;
	display: flex;
	flex-direction: row;
	align-items: center;
	position: relative;

	.scroll-left {
		position: absolute;
		svg {
			width: 1.6em;
			height: 1.6em;
			transform: rotate(180deg);
			stroke: ${colors.GREY['44']};
		}
	}

	.scroll-right {
		cursor: pointer;
		margin-left: auto;

		svg {
			width: 1.6em;
			height: 1.6em;
			stroke: ${colors.GREY['44']};
		}
	}

	.monthName {
		font-size: 1.8em;
		line-height: 0.94em;
		font-weight: 500;
		color: ${colors.GREY['66']};
		text-transform: capitalize;
		margin-left: 2.4rem;

		&.first {
			margin-left: 4rem;
		}
	}
`;

const DatePickerBigDualMonth = styled.div`
	display: flex;
	margin-top: 1.8em;
	.date-picker {
		width: 100%;
	}
`;

const DateList = styled.div`
	display: flex;
	flex-flow: row wrap;
`;

const CalendarBody = styled.div`
	z-index: 999;
	padding: ${props =>
		props.isFirstMonth
			? '1.6rem 2rem 2.4rem 3.2rem'
			: '1.6rem 3.2rem 2.4rem 2rem'};

	.day-list-container-dual-month {
		.day-list {
			display: flex;
			margin-top: 1.78em;
			.day-wrapper {
				text-align: center;
				width: 14.28%;
				span {
					font-size: 1.5em;
					line-height: 1.25em;
					font-weight: ${fonts.FONT_WEIGHT.MEDIUM};
					color: ${colors.GREY['44']};
				}
			}
		}
	}
`;

const MonthScrollDir = { LEFT: -1, RIGHT: +1 };

class BookingCalendarPopup extends DatePickerBigBase {
	componentDidMount() {
		const {
			inventoryMap,
			shouldScrollIntoView,
			product,
			hsidCookie,
		} = this.props;

		if (inventoryMap) {
			this.computeMonthDateMap();
		}
		if (shouldScrollIntoView) {
			requestAnimFrame(() => {
				const elem = this.selfRef.current;
				// elem.scrollIntoView({ behavior: 'smooth', block: 'center' });
			});
		}
		// Flexi cancellation experiment
		this.showFlexiCancellation = showFlexiCancellationIfExists(
			product,
			hsidCookie,
		);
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
			{ id, time: this.getFirstAvailableTimeKey(timeInventoryMap) },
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
			<DatePickerBigDualMonth>
				<div className='date-picker'>
					{isSecondMonth ? nextMonthDivs : monthDivs}
				</div>
			</DatePickerBigDualMonth>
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
				<div className='day-list'>{divArray}</div>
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
		let priceAsString = '';
		if (priceTag) {
			const { price, currency } = priceTag;
			const currencyWithPrecisionAsOne = {
				...currency.toJS(),
				precision: 1,
			};
			priceAsString = formatPrice(
				price,
				fromJS(currencyWithPrecisionAsOne),
				true,
				0,
			);
		}
		const selectedDateAsString = String(selectedDate);
		const fullDateAsString = format(date, 'yyyy-mm-dd');
		return (
			<DateBig
				isAvailable={Boolean(priceTag)}
				dateAsString={String(date.getDate())}
				priceAsString={priceAsString}
				cutPriceAsString={''}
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
					<DateList>{this.monthDateMap.get(month)}</DateList>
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
		const { nextVisibleMonth, currVisibleMonth } = this.state;
		const currMonthIndex = this.monthDateMap
			.keySeq()
			.findIndex(x => x === currVisibleMonth);
		const leftButton = !isSecondMonth ? (
			<div
				className='scroll-left'
				onClick={() => this.onMonthChange(MonthScrollDir.LEFT)}
			>
				<RightArrowSvgThicker />
			</div>
		) : null;
		const rightButton = isSecondMonth ? (
			<div
				className='scroll-right'
				onClick={() => this.onMonthChange(MonthScrollDir.RIGHT)}
			>
				<RightArrowSvgThicker />
			</div>
		) : null;
		return (
			<MonthTitle isSecondMonth={isSecondMonth}>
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
			</MonthTitle>
		);
	};

	getCalendarLoaderView = () => (
		<CalendarContainerDualMonth onClick={e => this.onOutsideClick(e)}>
			<CalendarWrapperDualMonth>
				<Loader />
			</CalendarWrapperDualMonth>
		</CalendarContainerDualMonth>
	);

	onOutsideClick = e => {
		if (e.target === this.selfRef.current) {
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

	getValidityStrip = () => {
		const { product, currentPage } = this.props;
		const { validity: validityFromProduct } = product;

		const { cancellation } = product;

		const validity = this.showFlexiCancellation
			? getCancellationTextFromHTML(cancellation)
			: validityFromProduct;

		if (validity && currentPage !== PAGE_TYPE.BOOKING)
			return <ValidityStrip validity={validity} />;
	};

	selfRef = React.createRef();

	render() {
		if (!this.monthDateMap) {
			return this.getCalendarLoaderView();
		}
		const {
			product: { validity },
		} = this.props;

		return (
			<CalendarContainerDualMonth
				className={`${
					this.monthDateMap.size === 1 ? 'single-month' : ''
				}`}
				onClick={e => this.onOutsideClick(e)}
			>
				<Calendar>
					<CalendarContainer hasValidityStrip={!!validity}>
						<CalendarWrapperDualMonth
							className=' first-month notranslate'
							ref={this.selfRef}
						>
							<TopBar>{this.getMonthHead(false)}</TopBar>
							<CalendarBody isFirstMonth>
								{this.getDaysDiv()}
								{this.getCalendarHTML(false)}
							</CalendarBody>
						</CalendarWrapperDualMonth>
						<CalendarWrapperDualMonth className='next-month notranslate'>
							<TopBar>{this.getMonthHead(true)}</TopBar>
							<CalendarBody>
								{this.getDaysDiv()}
								{this.getCalendarHTML(true)}
							</CalendarBody>
						</CalendarWrapperDualMonth>
					</CalendarContainer>
					{this.getValidityStrip()}
				</Calendar>
			</CalendarContainerDualMonth>
		);
	}
}

const mapStateToProps = (state, ownProps) => {
	const { id } = ownProps;
	return {
		pricing: getPricing(state, id),
		booking: getBooking(state, id),
		inventoryMap: getPricing(state, id) ? getInventoryMap(state, id) : null,
		selectedDate: getSelectedDate(state, id),
		currentPage: getCurrentPage(state),
		product: getProduct(state, id),
		hsidCookie: fromJS({ [COOKIE.SANDBOX_ID]: getSandboxID(state) }),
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
