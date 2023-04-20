import React from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import styled from 'styled-components';

import DateBig from 'Containers/common/dateBig';

import { trackEvent } from 'Utils/analytics';
import { getAnalyticsFlowType } from 'Utils/bookingFlowUtils';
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
	getInventoryMap,
	getPricing,
	getProduct,
	getSelectedDate,
} from 'Utils/stateUtils';
import { getLocationObjectFromRouter } from 'Utils/urlUtils';

import { setBookingDate } from 'Actions/booking';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';

import colors from 'Static/typography/colors';

import PageLoader from '../common/pageLoader';

import DatePickerBigMonth from './datePickerBigMonth';

const dateItemWidth = 8,
	dateItemMargin = 2,
	dateListWidth = 7 * (dateItemWidth + dateItemMargin),
	dayMargin = 0.3;

const DatePickerBigStyled = styled.div`
	.day-list {
		width: ${dateListWidth}em;
		margin: 2em 0;

		.day-wrapper {
			display: inline-block;
			width: ${dateItemMargin + dateItemWidth - dayMargin}em;
			text-align: center;
			margin-left: ${dayMargin}em;

			span {
				font-size: 1.3em;
				color: ${colors.GREY['9A']};
			}
		}
	}

	.month-list {
		.month-wrapper {
			.month-title {
				text-align: left;
				margin: 1em;

				span {
					text-transform: uppercase;
					font-size: 1.3em;
				}
			}

			.date-list {
				display: flex;
				flex-flow: row wrap;
				width: ${dateListWidth}em;
			}
		}
	}
`;

type DatePickerBigElementsProps = {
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
	pricing?: any;
	domainConfig?: any;
	isComparisonTable: boolean;
};

const DatePickerBigElements = ({
	product,
	pricing,
	domainConfig: { name },
	onDateSelected,
	isComparisonTable,
	selectedDate,
	goToNextStage,
	inventoryData,
}: DatePickerBigElementsProps) => {
	const [minInventoryMap, setMinInventoryMap] = React.useState(null);

	const getAllDates = () => {
		let allDates = [];
		const { fromDate: fromDateAsString, toDate: toDateAsString } =
			inventoryData;
		// get All Dates from month
		const firstDayOfMonthInventory = getDesiredFullMonthDate(
			fromDateAsString,
			false,
		);
		const lastDayOfMonthInventory = getDesiredFullMonthDate(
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

	const getDesiredFullMonthDate = (monthDate: any, isLastDayDate: any) => {
		const dateAsArray = monthDate.split('-');
		const month = dateAsArray[1];
		const year = dateAsArray[0];
		return getLastAndFirstDayOfMonthAndYear(year, month, isLastDayDate);
	};

	const getDaysDiv = () => {
		const dayInitials = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
		const divArray = dayInitials.map((day, index) => (
			<div className='day-wrapper' key={index}>
				<span>{day}</span>
			</div>
		));
		return <div className='day-list'>{divArray}</div>;
	};

	const getDistinctMonths = (dates: any) =>
		dates.map((x: any) => formatInMonthTitleFormat(x));

	const getEmptyDates = (firstDate: any) =>
		Array.from(new Array(firstDate.getDay()), (_, index) => (
			<DateBig
				isAvailable={false}
				isEmpty={true}
				key={index}
				// @ts-expect-error TS(2322): Type 'boolean' is not assignable to type 'never'.
				isSvgOrSeatmap={true}
			/>
		));

	const getDummyDates = (n: any, offset: any) =>
		Array.from(new Array(n), (_, index) => (
			<div className='date-big-wrapper dummy' key={index + offset} />
		));

	const getMonthDateList = (month: any, allDates: any) => {
		const { currency } = inventoryData;
		const monthDates = allDates.filter(
			(x: any) => formatInMonthTitleFormat(x) === month,
		);
		const dummyEmptyObjects = getEmptyDates(monthDates?.[0]);
		// @ts-expect-error TS(2769): No overload matches this call.
		const dummyDateObjects = [].concat(dummyEmptyObjects);
		if (!minInventoryMap)
			return dummyDateObjects.concat(
				// @ts-expect-error TS(2769): No overload matches this call.
				getDummyDates(monthDates.length, dummyEmptyObjects.length),
			);
		let sliceCount = 0;
		monthDates.forEach((date: any) => {
			const dateString = format(date, 'yyyy-mm-dd');
			const minInventory = (minInventoryMap as any).get(dateString);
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
			? getEmptyDates(monthDatesToShow?.[0])
			: [];
		// @ts-expect-error TS(2769): No overload matches this call.
		const dateObjects = [].concat(emptyObjects);
		return monthDatesToShow.length === 0
			? []
			: dateObjects.concat(
					monthDatesToShow.map((date: any, index: any) => {
						const dateString = format(date, 'yyyy-mm-dd');
						const minInventory = (minInventoryMap as any).get(
							dateString,
						);
						const priceTag = getPriceTagFromCalendarInv(
							minInventory,
							currency,
						);
						const key = index + emptyObjects.length;
						return getDateComp(date, priceTag, key);
					}),
			  );
	};

	const getDateLists = () => {
		const allDates = getAllDates();
		// @ts-expect-error TS(2802): Type 'Set<unknown>' can only be iterated through w... Remove this comment to see the full error message
		const months = [...new Set(getDistinctMonths(allDates))];
		return months
			.map(month => {
				const dates = getMonthDateList(month, allDates);
				return { name: month, dates };
			})
			.filter(x => x.dates.length > 0);
	};

	const getProcessedData = () => {
		const daysDiv = getDaysDiv();
		return { daysDiv, monthDateMap: getDateLists() };
	};

	const goToNextPage = (date: any) => {
		// Both mobile and desktop have different implementation of this function
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		goToNextStage(date);
	};

	const onDateSelectedHandler = (date: any) => {
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		onDateSelected(product, date);
		goToNextPage(date);
	};

	const getDateComp = (date: any, priceTag: any, key: any) => {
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
				isAvailable={Boolean(priceTag)}
				dateAsString={String(date.getDate())}
				price={priceToShow}
				// @ts-expect-error TS(2322): Type 'number | null | undefined' is not assignable... Remove this comment to see the full error message
				cutPrice={cutPriceToShow}
				// @ts-expect-error TS(2322): Type '(() => void) | null' is not assignable to ty... Remove this comment to see the full error message
				onClick={
					priceTag
						? () =>
								onDateSelectedHandler(
									format(date, 'yyyy-mm-dd'),
								)
						: null
				}
				currency={displayCurrency}
				isComparisonTable={isComparisonTable}
				key={key}
				isSvgOrSeatmap={true}
				selectedDate={String(selectedDate)}
			/>
		);
	};

	const computeMinInventoryMap = () => {
		const { inventoryMap } = inventoryData;
		const minInventoryMapData = new Map(Object.entries(inventoryMap));
		// @ts-expect-error TS(2345): Argument of type 'Map<string, unknown>' is not ass... Remove this comment to see the full error message
		setMinInventoryMap(minInventoryMapData);
	};

	// Being used in the children
	const getMonthDivs = (monthDateMap: any) =>
		monthDateMap.map((month: any, index: any) => {
			return (
				<DatePickerBigMonth
					month={month}
					ranking={index + 1}
					id={product.id}
					// @ts-expect-error TS(2554): Expected 2 arguments, but got 1.
					flowType={getAnalyticsFlowType(pricing)}
					mbName={name}
					key={index}
				/>
			);
		});

	const [isVisibilityTracked, setTrackVisibility] = React.useState(false);

	React.useEffect(() => {
		if (!isVisibilityTracked && minInventoryMap) {
			// @ts-expect-error TS(2554): Expected 2 arguments, but got 1.
			const flowType = getAnalyticsFlowType(pricing);
			const mbName = name === 'Headout' ? null : name;
			trackEvent({
				eventName: ANALYTICS_EVENTS.SEATMAP.CALENDAR_VIEWED,
				[ANALYTICS_PROPERTIES.TGID]: product.id,
				[ANALYTICS_PROPERTIES.FLOW_TYPE]: flowType,
				[ANALYTICS_PROPERTIES.MB_NAME]: mbName,
				[ANALYTICS_PROPERTIES.MONTHS_SHOWN]:
					Object.keys(monthDateMap).length,
			});
			setTrackVisibility(true);
		}
	}, [minInventoryMap]);

	React.useEffect(() => {
		computeMinInventoryMap();
	}, [pricing]);

	if (!minInventoryMap) {
		return <PageLoader />;
	}

	const { daysDiv, monthDateMap } = getProcessedData();
	const monthDivs = getMonthDivs(monthDateMap);

	return (
		<DatePickerBigStyled className='date-picker-big'>
			{daysDiv}
			<div className='month-list'>{monthDivs}</div>
		</DatePickerBigStyled>
	);
};

const mapStateToProps = (state: any, ownProps: any) => ({
	product: getProduct(state, ownProps.router.query.id),
	pricing: getPricing(state, ownProps.router.query.id),
	booking: getBooking(state, ownProps.router.query.id),
	inventoryMap: getInventoryMap(state, ownProps.router.query.id),
	selectedDate: getSelectedDate(state, ownProps.router.query.id),
	location: getLocationObjectFromRouter(
		ownProps.router.query,
		ownProps.router.pathname,
		ownProps.router.asPath,
	),
	domainConfig: getDomainConfig(state),
	inventoryData: getCalendarInventories(state, ownProps.router.query.id),
});

const mapDispatchToProps = (dispatch: any) => ({
	onDateSelected(product: any, date: any) {
		const { id } = product;
		dispatch(setBookingDate({ id, date }));
	},
});

const DatePickerBig = withRouter(
	connect(mapStateToProps, mapDispatchToProps)(DatePickerBigElements),
);

export default DatePickerBig;
