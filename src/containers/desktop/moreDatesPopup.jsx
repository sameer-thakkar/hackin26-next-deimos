import React from 'react';
import PropTypes from 'prop-types';
import { withRouter } from 'next/router';
import { connect } from 'react-redux';
import { OrderedMap } from 'immutable';
import moment from 'moment';
/* Utils */
import StateUtils from 'Utils/stateUtils';
import DateUtils from 'Utils/dateUtils';
import Gen from 'Utils/gen';
import * as BookingFlowUtils from 'Utils/bookingFlowUtils';
import requestAnimFrame from 'Utils/requestAnimFrameShimLayer';
/* Actions */
import { setBookingDate } from 'Actions/booking';
/* Components */
import DateBig from 'Components/common/dateBig';
import DatePickerBigBase from 'Components/common/datePickerBig';
import EmbedSvg from 'Components/common/embedSVG';
import Loader from 'Components/common/pageLoader';
import enhanceWithClickOutside from 'Components/common/outsideClickHoc';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import Conditional from 'Components/common/conditional';
/* Constants */
import { strings } from 'Constants/strings';

const MonthScrollDir = { LEFT: -1, RIGHT: +1 };
class BookingCalendarPopup extends DatePickerBigBase {
	static propTypes = {
		id: PropTypes.string.isRequired,
		pricing: PropTypes.object,
		booking: PropTypes.object.isRequired,
		selectedDate: PropTypes.string,
		inventoryMap: PropTypes.object,
		onClose: PropTypes.func.isRequired,
		onDateSelected: PropTypes.func.isRequired,
		isGetTicketsClicked: PropTypes.bool,
		useGetTicketsClicked: PropTypes.bool,
		shouldScrollIntoView: PropTypes.bool,
	};

	constructor(props) {
		super(props);
		this.selfRef = React.createRef();
		this.arrowSvg = require('Static/svg/feed-page.svg');
	}

	componentDidMount() {
		const { inventoryMap, shouldScrollIntoView } = this.props;
		if (inventoryMap) {
			this.computeMonthDateMap();
		}
		if (shouldScrollIntoView) {
			requestAnimFrame(() => {
				const elem = this.selfRef.current;
				elem.scrollIntoView({ behavior: 'smooth', block: 'center' });
			});
		}
	}

	componentDidUpdate(prevProps) {
		if (this.props.inventoryMap !== prevProps.inventoryMap) {
			this.computeMonthDateMap();
		}
	}

	computeMonthDateMap() {
		this.computeMinInventoryMap();
		this.monthDateMap = new OrderedMap(
			this.getDateLists().map(item => [item.name, item.dates]),
		);
		if (this.props.selectedDate) {
			this.setState({
				currVisibleMonth: DateUtils.formatInMonthTitleFormat(
					this.props.selectedDate,
				),
			});
		} else {
			this.setState({
				currVisibleMonth: this.monthDateMap.keySeq().first(),
			});
		}
	}

	contains(target) {
		this.base.contains(target);
	}

	onDateSelected = dateString => {
		const {
			pricing,
			booking,
			useGetTicketsClicked,
			isGetTicketsClicked,
			onDateSelected,
			onClose,
			router
		} = this.props;
		const { id } = booking;
		onDateSelected({ id, date: dateString });
		onClose();
		// Automatically move to next page
		if (useGetTicketsClicked && isGetTicketsClicked) {
			// NOTE: setting selectedDate explicitly since booking object doesn't update via mapStateToProps
			BookingFlowUtils.routeToBookingFlow(
				id,
				pricing,
				booking.set('selectedDate', dateString),
				{
					lang: router.query.lang
				}
			);
		}
	};

	getCalendarHTML() {
		const monthDivs = this.getMonthDiv(this.state.currVisibleMonth);
		return <div className='date-picker-big'>{monthDivs}</div>;
	}

	getDaysDiv = () => {
		const dayInitials = moment.weekdaysMin();
		const divArray = dayInitials.map((day, index) => (
			<div className='day-wrapper' key={index}>
				<LSpan>{day}</LSpan>
			</div>
		));
		return <div className='day-list'>{divArray}</div>;
	};

	getDateComp = (date, priceTag, key) => {
		let priceAsString = '';
		if (priceTag) {
			const { price, currency } = priceTag;
			priceAsString = Gen.formatPrice(price, currency, true);
		}
		return (
			<DateBig
				isAvailable={Boolean(priceTag)}
				dateAsString={String(date.getDate())}
				priceAsString={priceAsString}
				cutPriceAsString={''}
				onClick={
					priceTag
						? () =>
								this.onDateSelected(
									DateUtils.format(date, 'yyyy-mm-dd'),
								)
						: null
				}
				isEmpty={false}
				key={key}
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
		const availMonths = this.monthDateMap.keySeq();
		const currIndex = availMonths.findIndex(
			x => x === this.state.currVisibleMonth,
		);
		if (currIndex < 0 || currIndex >= availMonths.size) {
			return;
		}
		this.setState({
			currVisibleMonth: availMonths.get(currIndex + direction),
		});
	};

	getMonthHead = () => {
		// TODO: Adjust arrows here
		const currMonthIndex = this.monthDateMap
			.keySeq()
			.findIndex(x => x === this.state.currVisibleMonth);
		const monthName = this.state.currVisibleMonth;
		const leftButton = (
			<div
				className='scroll-left'
				onClick={() => this.onMonthChange(MonthScrollDir.LEFT)}
			>
				<EmbedSvg path={this.arrowSvg} symbolID='left-arrow' />
			</div>
		);
		const rightButton = (
			<div
				className='scroll-right'
				onClick={() => this.onMonthChange(MonthScrollDir.RIGHT)}
			>
				<EmbedSvg path={this.arrowSvg} symbolID='left-arrow' />
			</div>
		);
		return (
			<div className='month-title'>
				<Conditional if={currMonthIndex > 0}>{leftButton}</Conditional>
				<span>{monthName}</span>
				{currMonthIndex >= this.monthDateMap.size - 1
					? null
					: rightButton}
			</div>
		);
	};

	onOutsideClick = e => {
		if (e.target.className === 'booking-calendar-container') {
			this.props.onClose();
		}
	};

	handleClickOutside() {
		this.props.onClose();
	}

	getCalendarLoaderView = () => {
		const heading = moment().format('MMMM');
		return (
			<div
				className='booking-calendar-container'
				onClick={e => this.onOutsideClick(e)}
			>
				<div className='booking-calendar-wrapper'>
					<div className='top-bar'>
						<div className='month-title'>
							<span>{heading}</span>
						</div>
						{this.getDaysDiv()}
					</div>
					<Loader />
				</div>
			</div>
		);
	};

	render() {
		if (!this.monthDateMap) {
			return this.getCalendarLoaderView();
		}
		const { currencyName, localSymbol } = this.props.pricing.get(
			'currency',
		);
		return (
			<div
				className='booking-calendar-container'
				onClick={e => this.onOutsideClick(e)}
			>
				<div
					className='booking-calendar-wrapper notranslate'
					ref={this.selfRef}
				>
					<div className='top-bar'>
						{this.getMonthHead()}
						{this.getDaysDiv()}
					</div>
					{this.getCalendarHTML()}
					<div className='bottom-bar'>
						<LSpan>
							{strings.formatString(
								strings.HORIZONTAL_DATE_LIST.FOOTNOTE,
								`${currencyName} (${localSymbol})`,
							)}
						</LSpan>
					</div>
				</div>
			</div>
		);
	}
}
const mapStateToProps = (state, ownProps) => {
	/* Note: Don't compute anything here */
	const id = ownProps.id;
	const booking = StateUtils.getBooking(state, id);
	const pricing = StateUtils.getPricing(state, id);
	const selectedDate = StateUtils.getSelectedDate(state, id);
	const inventoryMap = pricing ? pricing.get('inventoryMap') : null;
	return {
		pricing,
		booking,
		selectedDate,
		inventoryMap,
	};
};

const mapDispatchToProps = dispatch => ({
	onDateSelected({ id, date }) {
		dispatch(setBookingDate({ id, date }));
	},
});

const BookingCalendar = withRouter(
	connect(
		mapStateToProps,
		mapDispatchToProps,
	)(enhanceWithClickOutside(BookingCalendarPopup)),
);

export default BookingCalendar;
