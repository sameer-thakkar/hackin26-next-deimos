import React from 'react';
import styled from 'styled-components';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import PageLoader from '../common/pageLoader';
import { getAnalyticsFlowType } from 'Utils/bookingFlowUtils';
import { trackEvent } from 'Utils/analytics';
import { ANALYTICS_PROPERTIES, ANALYTICS_EVENTS } from 'Constants/analytics';
import { setBookingDate } from 'Actions/booking';
import {
	addDay,
	format,
	formatInMonthTitleFormat,
	getLastAndFirstDayOfMonthAndYear,
	localDateToJsDate,
} from 'Utils/dateUtils';
import { getPriceTagFromCalendarInv } from 'Utils/calendarUtils';
import {
	getBooking,
	getDomainConfig,
	getInventoryMap,
	getPricing,
	getProduct,
	getSelectedDate,
	getCalendarInventories,
} from 'Utils/stateUtils';
import { floorPrice } from 'Utils/gen';
import { getLocationObjectFromRouter } from 'Utils/urlUtils';
import DateBig from 'Containers/common/dateBig';
import DatePickerBigMonth from './datePickerBigMonth';
import { PRODUCT_TAG_TYPE } from 'Constants/constants';
import colors from 'Static/typography/colors';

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

const DatePickerBigElements = ({
	product,
	pricing,
	domainConfig: { name },
	onDateSelected,
	isComparisonTable,
	selectedDate,
	goToNextStage,
	inventoryData,
}) => {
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
		while (curDate.getTime() <= toDate.getTime()) {
			allDates.push(curDate);
			curDate = addDay(curDate, 1);
		}
		return allDates;
	};

	const getDesiredFullMonthDate = (monthDate, isLastDayDate) => {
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

	const getDistinctMonths = dates =>
		dates.map(x => formatInMonthTitleFormat(x));

	const getEmptyDates = firstDate =>
		Array.from(new Array(firstDate.getDay()), (_, index) => (
			<DateBig
				isAvailable={false}
				isEmpty={true}
				key={index}
				isSvgOrSeatmap={true}
			/>
		));

	const getDummyDates = (n, offset) =>
		Array.from(new Array(n), (_, index) => (
			<div className='date-big-wrapper dummy' key={index + offset} />
		));

	const getMonthDateList = (month, allDates) => {
		const { currency } = inventoryData;
		const monthDates = allDates.filter(
			x => formatInMonthTitleFormat(x) === month,
		);
		const dummyEmptyObjects = getEmptyDates(monthDates?.[0]);
		const dummyDateObjects = [].concat(dummyEmptyObjects);
		if (!minInventoryMap)
			return dummyDateObjects.concat(
				getDummyDates(monthDates.length, dummyEmptyObjects.length),
			);
		let sliceCount = 0;
		monthDates.forEach(date => {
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
			? getEmptyDates(monthDatesToShow?.[0])
			: [];
		const dateObjects = [].concat(emptyObjects);
		return monthDatesToShow.length === 0
			? []
			: dateObjects.concat(
					monthDatesToShow.map((date, index) => {
						const dateString = format(date, 'yyyy-mm-dd');
						const minInventory = minInventoryMap.get(dateString);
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

	const goToNextPage = date => {
		// Both mobile and desktop have different implementation of this function
		goToNextStage(date);
	};

	const onDateSelectedHandler = date => {
		onDateSelected(product, date);
		goToNextPage(date);
	};

	const getDateComp = (date, priceTag, key) => {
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
				cutPrice={cutPriceToShow}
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

	const getDiscountedFuturesTours = tourMap =>
		Object.keys(tourMap).filter(tourId => {
			const item = tourMap[tourId];
			const tags = item?.[0]?.tags;
			return tags?.includes(PRODUCT_TAG_TYPE.DISCOUNTED_FUTURES);
		});

	const computeMinInventoryMap = () => {
		const { inventoryMap } = inventoryData;
		const minInventoryMapData = new Map(Object.entries(inventoryMap));
		setMinInventoryMap(minInventoryMapData);
	};

	// Being used in the children
	const getMonthDivs = monthDateMap =>
		monthDateMap.map((month, index) => {
			return (
				<DatePickerBigMonth
					month={month}
					ranking={index + 1}
					id={product.id}
					flowType={getAnalyticsFlowType(pricing)}
					mbName={name}
					key={index}
				/>
			);
		});

	const [isVisibilityTracked, setTrackVisibility] = React.useState(false);

	React.useEffect(() => {
		if (!isVisibilityTracked && minInventoryMap) {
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

DatePickerBigElements.propTypes = {
	id: PropTypes.string,
	product: PropTypes.object,
	booking: PropTypes.object,
	inventoryData: PropTypes.object,
	location: PropTypes.object,
	onDateSelected: PropTypes.func,
	goToNextStage: PropTypes.func,
	selectedDate: PropTypes.string,
	onClose: PropTypes.func,
	isGetTicketsClicked: PropTypes.bool,
	useGetTicketsClicked: PropTypes.bool,
	excludedClassesForClosingCalendar: PropTypes.array,
	shouldScrollIntoView: PropTypes.bool,
	currentPage: PropTypes.string,
	isDiscountedFutures: PropTypes.bool,
	pricing: PropTypes.object,
	domainConfig: PropTypes.object,
};

const mapStateToProps = (state, ownProps) => ({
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

const mapDispatchToProps = dispatch => ({
	onDateSelected(product, date) {
		const { id } = product;
		dispatch(setBookingDate({ id, date }));
	},
});

const DatePickerBig = withRouter(
	connect(mapStateToProps, mapDispatchToProps)(DatePickerBigElements),
);

export default DatePickerBig;
