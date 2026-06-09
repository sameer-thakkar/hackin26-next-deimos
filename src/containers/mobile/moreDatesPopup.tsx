import React, { useMemo } from 'react';
import { withRouter } from 'next/router';

import DateBig from 'Containers/common/dateBig';

import DatePickerBigBase from 'Components/common/datePickerBig';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import SelectScreenPopupHeader from 'Components/mobile/popupHeader';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import { format } from 'Utils/dateUtils';
import dayjs from 'Utils/dayjsUtil';
import { getBooking, getPricing, getSelectedDate } from 'Utils/stateUtils';
import type { TIntlAdapter } from 'I18n/types';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { setBookingDate } from 'Actions/booking';

type BookingCalendarPopupProps = React.ComponentProps<
	typeof DatePickerBigBase
> & {
	intl: TIntlAdapter;
	/** From `connect` / calendar popup usage (not on base DatePickerBig props). */
	pricing: ReturnType<typeof getPricing>;
	booking: ReturnType<typeof getBooking>;
	inventoryMap: unknown;
	selectedDate: string | undefined;
};

class BookingCalendarPopup extends DatePickerBigBase {
	declare props: BookingCalendarPopupProps;
	// @ts-expect-error TS(2416): Property 'state' in type 'BookingCalendarPopup' is... Remove this comment to see the full error message
	state = {
		addClass: false,
	};

	componentDidMount() {
		this.computeMinInventoryMap();
		this.addClass();
	}

	componentDidUpdate(prevProps: any) {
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

	onDateSelected = (dateString: any) => {
		const { booking, onDateSelected, onClose } = this.props;
		const { id } = booking;
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		onDateSelected({ id, date: dateString });
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		onClose();
	};

	getCalendarHTML() {
		const monthDivs = this.getMonthDivs(this.getDateLists());
		return <div className='date-picker-big'>{monthDivs}</div>;
	}

	getDaysDiv = () => {
		const dayInitials = dayjs.weekdaysMin();
		const divArray = dayInitials.map((day, index) => (
			<div className='day-wrapper' key={index}>
				<LSpan>{day}</LSpan>
			</div>
		));
		return <div className='day-list'>{divArray}</div>;
	};

	getDateComp = (date: any, priceTag: any, key: any) => {
		const { pricing, selectedDate } = this.props;
		const {
			currency: { localSymbol },
		} = pricing;

		let displayPrice;
		if (priceTag) {
			const { price } = priceTag;
			displayPrice = price;
		}
		const showLocalSymbol = localSymbol?.length === 1;
		const displayLocalSymbol = showLocalSymbol ? localSymbol : '';

		return (
			<DateBig
				isAvailable={Boolean(priceTag)}
				dateAsString={String(date.getDate())}
				price={displayPrice}
				// @ts-expect-error TS(2322): Type '(() => void) | null' is not assignable to ty... Remove this comment to see the full error message
				onClick={
					priceTag
						? () => this.onDateSelected(format(date, 'yyyy-mm-dd'))
						: null
				}
				isEmpty={false}
				currency={{ localSymbol: displayLocalSymbol }}
				key={key}
				isSvgOrSeatmap={true}
				selectedDate={String(selectedDate)}
			/>
		);
	};

	getMonthDivs = (monthDateMap: any) =>
		monthDateMap.map((month: any, index: any) => (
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
		const { pricing, onClose, intl } = this.props;
		const { addClass } = this.state;
		const { currencyName, localSymbol } = pricing?.currency ?? {};
		return (
			<div
				className={`booking-calendar-container ${
					addClass ? 'animate-calendar' : ''
				}`}
			>
				<SelectScreenPopupHeader
					onClose={onClose}
					heading={intl.t('HORIZONTAL_DATE_LIST.WHICH_DAY')}
				/>
				{this.getDaysDiv()}
				{this.getCalendarHTML()}
				<div className='bottom-bar'>
					<LSpan>
						*{' '}
						{intl.formatMessage(
							'HORIZONTAL_DATE_LIST.FOOTNOTE',
							`${currencyName} (${localSymbol})`,
						)}
					</LSpan>
				</div>
			</div>
		);
	}
}

const BookingCalendarPopupWithIntl = (
	props: Omit<BookingCalendarPopupProps, 'intl'>,
) => {
	const intl = useIntlAdapter();
	return <BookingCalendarPopup {...props} intl={intl} />;
};
const mapStateToProps = (state: any, ownProps: any) => {
	const id = ownProps.id;
	const booking = getBooking(state, id);
	const pricing = getPricing(state, id);
	const selectedDate = getSelectedDate(state, ownProps.id);

	const { inventoryMap } = pricing;
	return {
		pricing,
		booking,
		inventoryMap,
		selectedDate,
	};
};

const mapDispatchToProps = (dispatch: any) => ({
	// @ts-expect-error TS(7031): Binding element 'id' implicitly has an 'any' type.
	onDateSelected({ id, date }) {
		dispatch(setBookingDate({ id, date }));
	},
});

const ConnectedBookingCalendarPopup = (ownProps: any) => {
	const stateProps = useAppSelector((state: any) =>
		mapStateToProps(state, ownProps),
	);
	const dispatch = useAppDispatch();
	const dispatchProps = useMemo(
		() => mapDispatchToProps(dispatch),
		// eslint-disable-next-line react-hooks/exhaustive-deps
		[dispatch],
	);
	return (
		<BookingCalendarPopupWithIntl
			{...ownProps}
			{...stateProps}
			{...dispatchProps}
		/>
	);
};

const BookingCalendar = withRouter(ConnectedBookingCalendarPopup);
export default BookingCalendar;
