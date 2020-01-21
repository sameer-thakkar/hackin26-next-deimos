import React from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'react-router';
import moment from 'moment';
/* Utils */
import StateUtils from 'Utils/stateUtils';
import DateUtils from 'Utils/dateUtils';
import Gen from 'Utils/gen';
/* Actions */
import { setBookingDate } from 'Actions/booking';
/* Components */
import SelectScreenPopupHeader from 'Components/mobile/popupHeader';
import DateBig from 'Components/common/dateBig';
import DatePickerBigBase from 'Components/common/datePickerBig';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
/* Constants */
import { strings } from 'Constants/strings';

class BookingCalendarPopup extends DatePickerBigBase {
	state = {
		addClass: false,
	};

	componentDidMount() {
		this.computeMinInventoryMap();
		this.addClass();
	}

	componentDidUpdate(prevProps) {
		const {
			pricing: { inventoryMap: prevInventoryMap },
		} = prevProps;
		const {
			pricing: { inventoryMap },
		} = this.props;
		if (prevInventoryMap !== inventoryMap) {
			this.computeMinInventoryMap();
		}
	}

	onDateSelected = dateString => {
		const { booking, onDateSelected, onClose } = this.props;
		const { id } = booking;
		onDateSelected({ id, date: dateString });
		onClose();
	};

	getCalendarHTML() {
		const monthDivs = this.getMonthDivs(this.getDateLists());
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
		const { pricing } = this.props;
		const {
			currency: { localSymbol },
		} = pricing;
		let priceAsString = '';
		if (priceTag) {
			const { price, currency } = priceTag;
			priceAsString = Gen.formatPriceValue(price, currency, true);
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
				localSymbol={localSymbol}
				key={key}
			/>
		);
	};

	getMonthDivs = monthDateMap =>
		monthDateMap.map((month, index) => (
			<div className='month-list' key={index}>
				<div className='month-wrapper'>
					<div className='month-title'>
						<span>{month.name}</span>
					</div>
					<div className='date-list'>{month.dates}</div>
				</div>
			</div>
		));

	addClass = () => {
		setTimeout(() => {
			this.setState({
				addClass: true,
			});
		}, 0);
	};

	render() {
		const { pricing, onClose } = this.props;
		const { addClass } = this.state;
		const { currencyName, localSymbol } = pricing.get('currency');
		return (
			<div
				className={`booking-calendar-container ${
					addClass ? 'animate-calendar' : ''
				}`}
			>
				<SelectScreenPopupHeader
					onClose={onClose}
					heading={strings.HORIZONTAL_DATE_LIST.WHICH_DAY}
				/>
				{this.getDaysDiv()}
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
		);
	}
}
const mapStateToProps = (state, ownProps) => {
	const id = ownProps.id;
	const booking = StateUtils.getBooking(state, id);
	const pricing = StateUtils.getPricing(state, id);
	const { inventoryMap } = pricing;
	return {
		pricing,
		booking,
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
	)(BookingCalendarPopup),
);
export default BookingCalendar;
