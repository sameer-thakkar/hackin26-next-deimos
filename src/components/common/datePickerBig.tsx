import React from 'react';

import DateBig from 'Containers/common/dateBig';

import { getPriceTagFromCalendarInv } from 'Utils/calendarUtils';
import {
	addDay,
	format,
	formatInMonthTitleFormat,
	getLastAndFirstDayOfMonthAndYear,
	localDateToJsDate,
} from 'Utils/dateUtils';
import { floorPrice } from 'Utils/gen';
import {
	getBooking,
	getCalendarInventories,
	getDomainConfig,
	getProduct,
	getSelectedDate,
} from 'Utils/stateUtils';
import { getLocationObjectFromRouter } from 'Utils/urlUtils';

import { setBookingDate } from 'Actions/booking';

type DatePickerBigProps = {
	id?: string;
	product?: any;
	booking?: any;
	inventoryData?: any;
	location?: any;
	onDateSelected?: (...args: any[]) => any;
	goToNextStage?: (...args: any[]) => any;
	selectedDate?: string;
	onClose?: (...args: any[]) => any;
	isGetTicketsClicked?: boolean;
	useGetTicketsClicked?: boolean;
	excludedClassesForClosingCalendar?: any[];
	shouldScrollIntoView?: boolean;
	currentPage?: string;
	domainConfig?: any;
};

type DatePickerBigState = any;

export class DatePickerBig extends React.Component<
	DatePickerBigProps,
	DatePickerBigState
> {
	state = { minInventoryMap: null };

	getAllDates = () => {
		let allDates = [];
		const { fromDate: fromDateAsString, toDate: toDateAsString } =
			this.props.inventoryData;
		// get All Dates from month
		const firstDayOfMonthInventory = this.getDesiredFullMonthDate(
			fromDateAsString,
			false,
		);
		const lastDayOfMonthInventory = this.getDesiredFullMonthDate(
			toDateAsString,
			true,
		);
		const fromDate = localDateToJsDate(firstDayOfMonthInventory);
		const toDate = localDateToJsDate(lastDayOfMonthInventory);
		let curDate = addDay(fromDate, 0);
		while (curDate.getTime() <= (toDate as any).getTime()) {
			allDates.push(curDate);
			curDate = addDay(curDate, 1);
		}
		return allDates;
	};

	getDesiredFullMonthDate = (monthDate: any, isLastDayDate: any) => {
		const dateAsArray = monthDate.split('-');
		const month = dateAsArray[1];
		const year = dateAsArray[0];
		return getLastAndFirstDayOfMonthAndYear(year, month, isLastDayDate);
	};

	getDaysDiv = () => {
		const dayInitials = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
		const divArray = dayInitials.map((day, index) => (
			<div className='day-wrapper' key={index}>
				<span>{day}</span>
			</div>
		));
		return <div className='day-list'>{divArray}</div>;
	};

	getDistinctMonths = (dates: any[]) =>
		dates.map((x: any) => formatInMonthTitleFormat(x));

	getEmptyDates = (firstDate: any) =>
		Array.from(new Array(firstDate.getDay()), (_, index) => (
			<DateBig
				isAvailable={false}
				isEmpty={true}
				key={index}
				// @ts-expect-error TS(2322): Type 'boolean' is not assignable to type 'never'.
				isSvgOrSeatmap={true}
			/>
		));

	getDummyDates = (n: any, offset: any) =>
		Array.from(new Array(n), (_, index) => (
			<div className='date-big-wrapper dummy' key={index + offset} />
		));

	getMonthDateList = (month: any, allDates: any) => {
		const { inventoryData } = this.props;
		const { currency } = inventoryData;
		const monthDates = allDates.filter(
			(x: any) => formatInMonthTitleFormat(x) === month,
		);
		const dummyEmptyObjects = this.getEmptyDates(monthDates?.[0]);
		const minInventoryMap = this.getMinInventoryMap();
		// @ts-expect-error TS(2769): No overload matches this call.
		const dummyDateObjects = [].concat(dummyEmptyObjects);
		if (!minInventoryMap)
			return dummyDateObjects.concat(
				// @ts-expect-error TS(2769): No overload matches this call.
				this.getDummyDates(monthDates.length, dummyEmptyObjects.length),
			);
		let sliceCount = 0;
		monthDates.forEach((date: any) => {
			const dateString = format(date, 'yyyy-mm-dd');
			const minInventory = minInventoryMap.get(dateString);
			if (minInventory) {
				sliceCount -= date.getDay();
				return false;
			}
			sliceCount++;
			return true;
		});
		sliceCount = sliceCount < 0 ? 0 : sliceCount;
		const monthDatesToShow =
			sliceCount === monthDates.length
				? monthDates.slice(sliceCount)
				: monthDates;
		const emptyObjects = monthDatesToShow?.[0]
			? this.getEmptyDates(monthDatesToShow?.[0])
			: [];
		// @ts-expect-error TS(2769): No overload matches this call.
		const dateObjects = [].concat(emptyObjects);
		return monthDatesToShow.length === 0
			? []
			: dateObjects.concat(
					monthDatesToShow.map((date: any, index: any) => {
						const dateString = format(date, 'yyyy-mm-dd');
						const minInventory = minInventoryMap.get(dateString);
						const priceTag = getPriceTagFromCalendarInv(
							minInventory,
							currency,
						);
						const key = index + emptyObjects.length;
						return this.getDateComp(date, priceTag, key);
					}),
			  );
	};

	getDateLists = () => {
		const allDates = this.getAllDates();
		// @ts-expect-error TS(2802): Type 'Set<unknown>' can only be iterated through w... Remove this comment to see the full error message
		const months = [...new Set(this.getDistinctMonths(allDates))];
		return months
			.map(month => {
				const dates = this.getMonthDateList(month, allDates);
				return { name: month, dates };
			})
			.filter(x => x.dates.length > 0);
	};

	getProcessedData = () => {
		const daysDiv = this.getDaysDiv();
		return { daysDiv, monthDateMap: this.getDateLists() };
	};

	getMinInventoryMap = () => (this as any).minInventoryMap;

	getDateComp = (date: any, priceTag: any, key: any) => {
		// @ts-expect-error TS(2339): Property 'isComparisonTable' does not exist on typ... Remove this comment to see the full error message
		const { isComparisonTable, selectedDate } = this.props;
		let priceToShow;
		let cutPriceToShow;
		let displayCurrency;
		if (priceTag) {
			const { price, originalPrice, currency } = priceTag;
			displayCurrency = currency;
			priceToShow = floorPrice(price);
			cutPriceToShow =
				originalPrice > price ? floorPrice(originalPrice) : null;
		}

		return (
			<DateBig
				// @ts-ignore
				isAvailable={Boolean(priceTag) as boolean}
				// @ts-ignore
				dateAsString={String(date.getDate())}
				// @ts-ignore
				price={priceToShow}
				// @ts-ignore
				cutPrice={cutPriceToShow}
				// @ts-ignore
				onClick={
					priceTag
						? () =>
								(this as any).onDateSelected(
									format(date, 'yyyy-mm-dd'),
								)
						: null
				}
				// @ts-ignore
				currency={displayCurrency}
				// @ts-ignore
				isComparisonTable={isComparisonTable}
				// @ts-ignore
				key={key}
				// @ts-ignore
				isSvgOrSeatmap={true}
				// @ts-ignore
				selectedDate={String(selectedDate)}
			/>
		);
	};

	computeMinInventoryMap = () => {
		const { inventoryData } = this.props;
		const { inventoryMap } = inventoryData;
		let minInventoryMap = new Map(Object.entries(inventoryMap));
		this.setState({ minInventoryMap });
		(this as any).minInventoryMap = minInventoryMap;
	};

	goToNextPage(date: any) {
		// Both mobile and desktop have different implementation of this function
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		this.props.goToNextStage(date);
	}
}

export const mapStateToProps = (state: any, ownProps: any) => {
	const {
		router: { query, pathname, asPath },
	} = ownProps;
	const { id } = query;

	return {
		product: getProduct(state, id),
		inventoryData: getCalendarInventories(state, id),
		booking: getBooking(state, id),
		selectedDate: getSelectedDate(state, id),
		location: getLocationObjectFromRouter(query, pathname, asPath),
		domainConfig: getDomainConfig(state),
	};
};

export const mapDispatchToProps = (dispatch: any) => ({
	onDateSelected(product: any, date: any) {
		const { id } = product;
		dispatch(setBookingDate({ id, date }));
	},
});

export default DatePickerBig;
