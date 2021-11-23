import React from 'react';
import { withRouter } from 'next/router';
import { connect } from 'react-redux';
import { List, OrderedMap } from 'immutable';
import moment from 'moment';
import { getFontDetailsByLabel } from '@headout/aer';
import {
	getBooking,
	getCurrentPage,
	getPricing,
	getProduct,
	getSelectedDate,
} from 'Utils/stateUtils';
import {
	addDay,
	format,
	formatInMonthTitleFormat,
	getLastAndFirstDayOfMonthAndYear,
	localDateToJsDate,
} from 'Utils/dateUtils';
import { floorPrice } from 'Utils/gen';
import DateBig, {
	DateBigWrapper,
} from 'Components/desktop/productPageRevamped/dateBig';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import { LeftArrowSvg } from 'Assets/svg/productPage';
import {
	getListingPriceFromPriceProfile,
	getPriceTag,
} from 'Utils/pricingUtils';
import useCaptureClickOutside from 'Hooks/useCaptureClickOutside';
import {
	setBookingDate,
	setBookingTourId,
	setBookingVariantId,
} from 'Actions/booking';
import styled from 'styled-components';
import colors from 'Static/typography/colors';
import PlatformUtils from 'Utils/platformUtils';
import Conditional from 'Components/common/conditional';
import { strings } from 'Constants/strings';
import { INVENTORY_STATUS } from 'Constants/constants';
import TYPE_LABELS from 'Static/typography/labels';
import { getProductListingPriceValue } from 'Utils/productUtils';
import { isSingleTourProduct } from 'Utils/bookingFlowUtils';

const CalendarWrapper = styled.div`
	display: flex;
	flex-direction: column;
	width: auto;
	max-width: 41em;
	padding: 0;

	&& ${DateBigWrapper} {
		min-height: 5rem;

		.price {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_XS)};
			color: ${colors.GREY['88']};
		}

		.date-label {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE_HEAVY)};
			color: ${colors.GREY['44']};
		}
	}

	${DateBigWrapper}.selected-date,
	${DateBigWrapper}:hover {
		.date-label,
		.price {
			color: ${colors.PURPS};
		}
	}
	${DateBigWrapper}.unavailable {
		.date-label {
			span {
				color: ${colors.GREY['C4']};
			}
		}
	}

	&.animate-calendar {
		opacity: 1;
	}

	.day-list-container {
		.day-list {
			display: flex;

			.day-wrapper {
				width: 5vw;

				span {
					${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)};
				}
			}
		}
	}

	.date-picker-big-dual-month {
		display: flex;
		grid-area: dates-list;
		flex-direction: column;
		padding: 2em;

		.date-picker {
			width: 100%;
			margin-top: 1.8em;
		}

		.date-list {
			display: flex;
			flex-flow: row wrap;
		}
	}

	.page-loader {
		height: 100%;
	}

	.day-list-container-dual-month {
		grid-area: days-list;

		.day-list {
			display: flex;
			margin-top: 1.78em;

			.day-wrapper {
				text-align: center;
				width: 14.28%;

				span {
					${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)};
					color: ${colors.GREY['44']};
				}
			}
		}
	}

	@media (max-width: 768px) {
		padding: 0;
		width: 100%;
		min-width: unset;

		&:last-child {
			padding-bottom: 6rem;
		}

		.date-picker-big-dual-month {
			margin-top: 0;
			padding: 0 2rem;

			.date-picker {
				margin: 0;
			}
		}
	}
`;

const StyledDualMonthCalendar = styled.div`
	display: flex;
	justify-content: center;
	position: absolute;
	z-index: 2;
	background: #fff;
	border: 1px solid #ebebeb;
	border-radius: 0.8em;
	box-shadow: 0 2px 6px 0 rgb(0 0 0 / 6%);
	top: 10em;
	min-height: 30em;
	cursor: default;
	padding: 0;

	${({ isSvgCalendar }) =>
		isSvgCalendar
			? `
		left: 0;
		right: unset;
		${CalendarWrapper} {
			min-width: 41rem;
		}
	`
			: `
		left: unset;
		right: 0;
	`}

	& ${CalendarWrapper}:first-child {
		.month-title {
			border-radius: 0.8rem 0 0 0;
		}
	}
	& ${CalendarWrapper}:last-child {
		.month-title {
			border-radius: 0 0.8rem 0 0;
		}
	}

	@media (max-width: 768px) {
		top: unset;
		bottom: 0;
		left: 0;
		position: fixed;
		display: grid;
		grid-row-gap: 4rem;
		height: 75vh;
		overflow-y: scroll;
		border-radius: 2em 2em 0 0;
		padding: 0;
		align-items: start;
		align-content: start;
	}
`;

const TopBar = styled.div`
	display: flex;
	flex-direction: column;

	.month-title {
		grid-area: month-name;
		text-align: left;
		padding: 1.2em 1.2em 1.2em 4em;
		background: ${colors.GREY['F8']};
		display: flex;
		flex-direction: row;
		justify-content: left;
		position: relative;

		.scroll-left {
			left: 1em;
			bottom: 1em;
			position: absolute;
			cursor: pointer;

			svg {
				width: 1em;
				height: 1.3em;
				fill: ${colors.GREY['44']};
			}
		}

		.scroll-right {
			right: 2em;
			bottom: 1em;
			position: absolute;
			cursor: pointer;

			svg {
				transform: rotate(180deg);
				width: 1em;
				height: 1.3em;
				fill: ${colors.GREY['44']};
			}
		}

		.scroll-left,
		.scroll-right {
			transform: translateY(-50%);
		}

		span {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
			color: ${colors.GREY['66']};
			text-transform: capitalize;
		}
	}

	@media (max-width: 768px) {
		.month-title {
			text-align: left;
			justify-content: left;
			padding: 0 2rem 2.4rem;
			position: unset;
			background: unset;
		}
		${({ isSticky }) =>
			isSticky
				? `
			top: 0;
			position: sticky;
			z-index: 1;
			.day-list-container-dual-month {
				padding: 1.2rem 2rem ;
				${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)};
				background: ${colors.GREY.F8};
				.day-list {
					display: flex;
					flex-flow: row wrap;
					.day-wrapper {
						flex-direction: column;
	                    width: calc(100% / 7);
						text-align: center;
					}
				}
				
			}

		`
				: ``}
	}
`;

const StickyFooter = styled.div`
	position: fixed;
	bottom: 0;
	width: 100%;
	padding: 1.8rem 0;
	background: ${colors.GREY['F0']};
	color: ${colors.GREY['75']};
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)};
	text-align: center;
`;

const MonthScrollDir = { LEFT: -1, RIGHT: +1 };

const BookingCalendarPopup = ({
	pricing,
	selectedDate,
	tourId,
	product,
	onClose,
	changeBookingDate,
	id,
	trackDateSelected,
	onTourChange,
	onVariantChange,
	hidePrice,
	isSvgCalendar = false,
}) => {
	const selfRef = React.useRef(null);
	const isDesktop = PlatformUtils.isDesktop();
	const [minInventoryMap, setMinInventoryMap] = React.useState(null);
	const [monthDateMap, setMonthDateMap] = React.useState(null);
	const [monthProgress, setMonthProgress] = React.useState({});

	const handleClickOutside = () => onClose();

	useCaptureClickOutside(selfRef, handleClickOutside);

	React.useEffect(() => {
		if (!isDesktop && typeof window !== 'undefined') {
			window.document?.body?.classList?.add('no-scroll');
		}
		return () => {
			window?.document?.body?.classList?.remove('no-scroll');
		};
	}, [isDesktop]);

	// Compute date->minPrice map.
	React.useEffect(() => {
		const priceOf = inventory => {
			if (!inventory) return Number.MAX_SAFE_INTEGER;
			return getListingPriceFromPriceProfile(
				inventory.get('finalPriceProfile'),
			);
		};
		const { inventoryMap } = pricing;
		let minInventoryMap = new Map();
		inventoryMap.forEach((tourInvMap, dateKey) => {
			const allInv = new List(tourInvMap.valueSeq().flatten(true));
			const minPriceInv = allInv.minBy(inv => priceOf(inv));
			minInventoryMap = minInventoryMap.set(dateKey, minPriceInv);

			minInventoryMap = minInventoryMap.set(dateKey, minPriceInv);
		});
		setMinInventoryMap(minInventoryMap);
	}, [pricing, tourId]);

	const getEmptyDates = firstDate =>
		Array.from(new Array(firstDate.getDay()), (_, index) => (
			<DateBig isAvailable={false} isEmpty={true} key={index} />
		));

	const getDummyDates = (n, offset) =>
		Array.from(new Array(n), (_, index) => (
			<div className='date-big-wrapper dummy' key={index + offset} />
		));

	const getDesiredFullMonthDate = (monthDate, isLastDayDate) => {
		const dateAsArray = monthDate.split('-');
		const month = dateAsArray[1];
		const year = dateAsArray[0];
		return getLastAndFirstDayOfMonthAndYear(year, month, isLastDayDate);
	};

	const getDistinctMonths = dates =>
		dates
			.map(x => formatInMonthTitleFormat(x))
			.toOrderedSet()
			.toList();

	const getAllDates = React.useCallback(() => {
		let allDates = new List([]);
		const { fromDate: fromDateAsString, toDate: toDateAsString } = pricing;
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
			allDates = allDates.push(curDate);
			curDate = addDay(curDate, 1);
		}
		return allDates;
	}, [pricing]);

	const getDateComp = React.useCallback(
		(date, priceTag, key, inventory) => {
			const { availability } = inventory || {};
			const { tourIds, inventoryStructure } = pricing;
			const onDateSelected = (date, changeQuery) => {
				const selectedDateAsString = String(selectedDate);
				const fullDateAsString = format(date, 'yyyy-mm-dd');
				if (selectedDateAsString === fullDateAsString) {
					onClose();
				} else if (priceTag) {
					if (trackDateSelected)
						trackDateSelected({ id, date, tourIds });
					changeBookingDate({ id, date }, changeQuery);
					if (!isSingleTourProduct(inventoryStructure)) {
						onTourChange({ id });
						onVariantChange({ id });
					}
					onClose();
				}
			};

			let displayCurrency,
				displayPrice,
				displayCutPrice,
				isMinPriceDate = false;
			if (priceTag) {
				const { price, currency, originalPrice } = priceTag;
				displayCutPrice =
					originalPrice > price ? floorPrice(originalPrice) : null;
				displayCurrency = currency;
				displayPrice = price;
				isMinPriceDate = price === getProductListingPriceValue(product);
			}
			const selectedDateAsString = String(selectedDate);
			const fullDateAsString = format(date, 'yyyy-mm-dd');
			return (
				<DateBig
					isAvailable={Boolean(priceTag)}
					unavailableText={''}
					dateAsString={String(date.getDate())}
					price={displayPrice}
					currency={displayCurrency}
					isSoldOut={availability === INVENTORY_STATUS.CLOSED}
					cutPriceAsString={''}
					onClick={() => onDateSelected(fullDateAsString)}
					key={key}
					fullDate={fullDateAsString}
					selectedDate={selectedDateAsString}
					isMinPriceDate={isMinPriceDate}
					hidePrice={hidePrice}
				/>
			);
		},
		[
			changeBookingDate,
			id,
			onClose,
			pricing,
			product,
			selectedDate,
			trackDateSelected,
		],
	);

	const getDateLists = React.useCallback(() => {
		const getMonthDateList = (month, allDates) => {
			const { priceProfileMap, currency } = pricing;
			const monthDates = allDates.filter(
				x => formatInMonthTitleFormat(x) === month,
			);
			const dummyEmptyObjects = new List(
				getEmptyDates(monthDates.first()),
			);
			const dummyDateObjects = new List().concat(dummyEmptyObjects);
			if (!minInventoryMap)
				return dummyDateObjects.concat(
					new List(
						getDummyDates(monthDates.size, dummyEmptyObjects.size),
					),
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
				sliceCount === monthDates.size
					? monthDates.slice(sliceCount)
					: monthDates;
			const emptyObjects = monthDatesToShow.first()
				? new List(getEmptyDates(monthDatesToShow.first()))
				: new List();
			const dateObjects = new List().concat(emptyObjects);
			return monthDatesToShow.size === 0
				? new List()
				: dateObjects.concat(
						monthDatesToShow.map((date, index) => {
							const dateString = format(date, 'yyyy-mm-dd');
							const minInventory = minInventoryMap.get(
								dateString,
							);
							const priceTag = getPriceTag(
								minInventory,
								priceProfileMap,
								currency,
							);
							const key = index + emptyObjects.size;
							return getDateComp(
								date,
								priceTag,
								key,
								minInventory,
							);
						}),
				  );
		};

		const allDates = getAllDates();
		const months = getDistinctMonths(allDates);
		return months
			.map(month => {
				const dates = getMonthDateList(month, allDates);
				return { name: month, dates };
			})
			.filter(x => x.dates.size > 0);
	}, [getAllDates, getDateComp, minInventoryMap, pricing]);

	const getDaysDiv = () => {
		const dayInitials = moment.weekdaysMin();
		const divArray = dayInitials.map((day, index) => (
			<div className='day-wrapper' key={index}>
				<LSpan className='block'>{day}</LSpan>
			</div>
		));
		return (
			<div className='day-list-container-dual-month'>
				<div className='day-list first-mont'>{divArray}</div>
			</div>
		);
	};

	const getMonthDiv = month => {
		if (!monthDateMap) return null;
		return (
			<div className='month-list' key={month}>
				<div className='month-wrapper'>
					<div className='date-list'>{monthDateMap.get(month)}</div>
				</div>
			</div>
		);
	};

	React.useEffect(() => {
		setMonthDateMap(
			new OrderedMap(getDateLists().map(item => [item.name, item.dates])),
		);
	}, [getDateLists, minInventoryMap]);

	React.useEffect(() => {
		if (!monthDateMap) return;
		if (selectedDate) {
			const currentVisibleMonth = formatInMonthTitleFormat(selectedDate);
			let currMonthIndex = monthDateMap
				.keySeq()
				.findIndex(x => x === currentVisibleMonth);
			let nextVisibleMonthIndex =
				currMonthIndex >= monthDateMap.size - 1
					? null
					: currMonthIndex + 1;
			//If users selects last month, show nextMonth as currentMonth
			if (nextVisibleMonthIndex === null && monthDateMap.size > 1) {
				currMonthIndex -= 1;
				nextVisibleMonthIndex = monthDateMap.size - 1;
			}
			setMonthProgress({
				currVisibleMonth:
					currMonthIndex || currMonthIndex === 0
						? monthDateMap.keySeq().toArray()[currMonthIndex]
						: null,
				nextVisibleMonth: nextVisibleMonthIndex
					? monthDateMap.keySeq().toArray()[nextVisibleMonthIndex]
					: null,
			});
		} else {
			setMonthProgress({
				currVisibleMonth: monthDateMap.keySeq().first(),
				nextVisibleMonth: monthDateMap.keySeq().toArray()[1],
			});
		}
	}, [monthDateMap, selectedDate]);

	const MonthHeader = React.useCallback(
		({ month, isDesktop }) => {
			const onMonthChange = direction => {
				const { nextVisibleMonth, currVisibleMonth } = monthProgress;
				const availMonths = monthDateMap.keySeq();
				const currIndex = availMonths.findIndex(
					x => x === currVisibleMonth,
				);
				const nextIndex = nextVisibleMonth
					? availMonths.findIndex(x => x === nextVisibleMonth)
					: null;
				if (currIndex < 0 || currIndex >= availMonths.size) {
					return;
				}

				setMonthProgress({
					currVisibleMonth: availMonths.get(currIndex + direction),
					nextVisibleMonth: nextIndex
						? availMonths.get(nextIndex + direction)
						: null,
				});
			};

			const { nextVisibleMonth, currVisibleMonth } = monthProgress;
			if (!monthDateMap) return null;
			const currMonthIndex = monthDateMap
				.keySeq()
				.findIndex(x => x === currVisibleMonth);
			const isSecondMonth = month === nextVisibleMonth;
			const leftButton =
				!isSecondMonth && isDesktop ? (
					<div
						className='scroll-left'
						onClick={() => onMonthChange(MonthScrollDir.LEFT)}
					>
						<LeftArrowSvg />
					</div>
				) : null;
			const rightButton =
				isSecondMonth && isDesktop ? (
					<div
						className='scroll-right'
						onClick={() => onMonthChange(MonthScrollDir.RIGHT)}
					>
						<LeftArrowSvg />
					</div>
				) : null;
			return (
				<div className='month-title'>
					{currMonthIndex <= 0 ? null : leftButton}
					{!isSecondMonth ? (
						<span className='monthName first'>{month}</span>
					) : null}
					{nextVisibleMonth && isSecondMonth ? (
						<span className='monthName second'>{month}</span>
					) : null}
					{currMonthIndex >= monthDateMap.size - 2
						? null
						: rightButton}
				</div>
			);
		},
		[monthDateMap, monthProgress],
	);

	if (!pricing || !monthProgress.currVisibleMonth) return null;

	const getCalendarByMonth = month => {
		return (
			<CalendarWrapper>
				<TopBar>
					<MonthHeader month={month} isDesktop={isDesktop} />
				</TopBar>
				<div className='date-picker-big-dual-month'>
					{isDesktop ? getDaysDiv() : null}
					<div className='date-picker'>{getMonthDiv(month)}</div>
				</div>
			</CalendarWrapper>
		);
	};

	const monthsToShow = monthDateMap
		.keySeq()
		.toJS()
		.filter(
			monthName =>
				monthName === monthProgress.currVisibleMonth ||
				monthName === monthProgress.nextVisibleMonth ||
				!isDesktop,
		);
	const { currency: { currencyName, symbol } = {} } = product;

	return (
		<StyledDualMonthCalendar
			isSingleMonth={monthDateMap?.size === 1}
			ref={selfRef}
			isSvgCalendar={isSvgCalendar}
		>
			<Conditional if={!isDesktop}>
				<TopBar isSticky>{getDaysDiv()}</TopBar>
				<StickyFooter>
					{strings.formatString(
						strings.HORIZONTAL_DATE_LIST.FOOTNOTE,
						`${currencyName} (${symbol})`,
					)}
				</StickyFooter>
			</Conditional>
			{monthsToShow.map(monthName => getCalendarByMonth(monthName))}
		</StyledDualMonthCalendar>
	);
};

const mapStateToProps = (state, ownProps) => {
	return {
		pricing: getPricing(state, ownProps.id),
		booking: getBooking(state, ownProps.id),
		selectedDate: getSelectedDate(state, ownProps.id),
		currentPage: getCurrentPage(state),
		product: getProduct(state, ownProps.id),
	};
};

const mapDispatchToProps = {
	changeBookingDate: setBookingDate,
	onTourChange: setBookingTourId,
	onVariantChange: setBookingVariantId,
};

const DualMonthBookingCalendar = withRouter(
	connect(mapStateToProps, mapDispatchToProps)(BookingCalendarPopup),
);

export default DualMonthBookingCalendar;
