import React, { useCallback, useEffect } from 'react';
import { withRouter } from 'next/router';
import dynamic from 'next/dynamic';
import { connect } from 'react-redux';
import moment from 'moment';
import groupBy from 'lodash.groupby';

/* Utils, Actions, Hooks */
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
	formatToDay,
	getLastAndFirstDayOfMonthAndYear,
	localDateToJsDate,
} from 'Utils/dateUtils';
import {
	getListingPriceFromPriceProfile,
	getPriceTag,
} from 'Utils/pricingUtils';
import PlatformUtils from 'Utils/platformUtils';
import { arrayMedian } from 'Utils/arrayUtils';
import {
	isComboVariant,
	isSingleTourProduct,
	routeToBookingFlow,
	validateTimeSelection,
} from 'Utils/bookingFlowUtils';
import { trackEvent } from 'Utils/analytics';
import { flatten } from 'Utils/gen';
import useCaptureClickOutside from 'Hooks/useCaptureClickOutside';
import {
	setBookingDate,
	setBookingTime,
	setBookingTourId,
	setBookingVariantId,
} from 'Actions/booking';
/* Constants */
import { CALENDAR_CONSTS, PAGE_TYPE } from 'Constants/constants';
import { readDateSelection, readTimeSelection } from 'Utils/localStorageUtils';

/* Components/Containers */
const RegularCalendar = dynamic(() =>
	import('Components/desktop/regularCalendar'),
);
const SevenDaysCalendar = dynamic(() =>
	import('Components/desktop/sevenDaysCalendar'),
);
const DateListCalendar = dynamic(() =>
	import('Components/desktop/dateListCalendar'),
);
const MobileCalendar = dynamic(() => import('Components/mobile/calendar'));
const CalendarLoader = dynamic(() =>
	import('Components/common/calendarLoader'),
);

const {
	CAL_TYPES,
	MAX_INVS_IN_DATE_LIST_CAL,
	TOTAL_WEEK_DAYS,
} = CALENDAR_CONSTS;

const Calendar = ({
	id,
	pricing,
	onClose,
	excludedClassesForClosingCalendar,
	selectedDate,
	changeBookingDate,
	onTourChange,
	onVariantChange,
	booking,
	router,
	useGetTicketsClicked,
	isGetTicketsClicked,
	shouldScrollIntoView,
	isComparisonTable,
	hidePrice,
	isSeatmap,
	isSvg,
	currentPage,
	changeBookingTime,
	changeTourDate,
	tourId,
	selectedTourDate,
	trackDateSelected,
}) => {
	let calendarType;
	const isDesktop = PlatformUtils.isDesktop();
	const [node, setNode] = React.useState(null);
	const [minInventoryMap, setMinInventoryMap] = React.useState(null);

	const closeCalendar = () => {
		trackEvent({
			eventName: 'Calendar Closed',
			'Tour Group ID': Number(id),
			'Tour ID': tourId ? tourId : null,
			'Calendar Type': calendarType,
		});
		onClose();
	};

	const handleClose = e => {
		const { target } = e;
		const targetClassList = [...target.classList];

		// don't close if target has excluded class
		if (
			!excludedClassesForClosingCalendar?.some(el =>
				targetClassList.includes(el),
			)
		) {
			closeCalendar();
		}
	};

	const getNode = useCallback(node => {
		if (node !== null) setNode(node);
	}, []);

	const sendCalendarOpenedEvent = useCallback(
		(id, type) => {
			trackEvent({
				eventName: 'Calendar Opened',
				'Tour Group ID': Number(id),
				'Tour ID': tourId ? tourId : null,
				'Calendar Type': type,
			});
		},
		[tourId],
	);

	const sendDateSelectedEvent = (date, type, isFaded, isMinPrice) => {
		if (trackDateSelected) {
			trackDateSelected({ date, tourId, id });
		}
		trackEvent({
			eventName: 'Calendar Date Selected',
			'Tour Group ID': Number(id),
			'Tour ID': tourId ? tourId : null,
			'Selected Date': date,
			'Table Type': isComparisonTable ? 'Comparison Table' : 'Normal',
			'Calendar Type': type,
			'Is Price Faded': isFaded,
			'Is Minimum Price': isMinPrice,
		});
	};

	const sendNextClickedEvent = (type, direction) => {
		trackEvent({
			eventName: 'Calendar Next Button Clicked',
			'Tour Group ID': Number(id),
			'Tour ID': tourId ? tourId : null,
			'Calendar Type': type,
			Direction: direction === 1 ? 'Next' : 'Previous',
		});
	};

	const getFirstAvailableTimeKey = timeInventoryMap =>
		Object.keys(groupBy(flatten(timeInventoryMap), 'startTime'))?.[0];

	const onDateSelected = (date, priceTag, type, isFaded, isMinPrice) => {
		const { tourIds, inventoryStructure } = pricing;
		const { selectedVariantId } = booking;
		const isCombo = isComboVariant(pricing, selectedVariantId);
		const selectedDateAsString = String(selectedDate);
		const fullDateAsString = format(date, 'yyyy-mm-dd', true);
		const changeQuery = currentPage === PAGE_TYPE.BOOKING;
		const timeInventoryMap = pricing?.inventoryMap?.[fullDateAsString];

		if (selectedDateAsString === fullDateAsString) {
			closeCalendar();
		} else if (priceTag) {
			if (isCombo) {
				changeTourDate({ id, date, tourId }, true);
			} else {
				sendDateSelectedEvent(date, type, isFaded, isMinPrice);
				changeBookingDate({ id, date, tourIds });
				// set the first available time on date change
				const cachedTime = validateTimeSelection(
					pricing,
					readDateSelection(id),
					readTimeSelection(id),
				);
				changeBookingTime(
					{
						id,
						time:
							cachedTime ||
							getFirstAvailableTimeKey(timeInventoryMap),
						isComparisonTable,
						defaultSelection: true,
					},
					changeQuery,
				);

				// clears the tour selection on date change
				if (!isSingleTourProduct(inventoryStructure) && !isSeatmap) {
					onTourChange({ id, tourId: null, defaultSelection: true });
					onVariantChange({
						id,
						variantId: null,
						defaultSelection: true,
					});
				}
			}

			closeCalendar();
		}

		// move to next page
		if (useGetTicketsClicked && isGetTicketsClicked) {
			// NOTE: setting selectedDate explicitly since booking object doesn't update via mapStateToProps
			const {
				query: { lang },
			} = router;
			routeToBookingFlow(
				id,
				pricing,
				{
					...booking,
					selectedDate: fullDateAsString,
				},
				{
					lang,
				},
			);
		}
	};

	const priceOf = inventory => {
		if (!inventory) return Number.MAX_SAFE_INTEGER;
		return getListingPriceFromPriceProfile(inventory['finalPriceProfile']);
	};

	const computeMinInventoryMap = useCallback(() => {
		let { inventoryMap } = pricing;

		// if combos
		if (tourId) {
			const { inventoryMapByTourDate } = pricing;
			inventoryMap = inventoryMapByTourDate[tourId];
		}

		let minInventoryMap = new Map();

		Object.keys(inventoryMap).forEach(dateKey => {
			let flattenInventoryByDate = inventoryMap[dateKey];

			// if not combos
			if (!tourId) {
				flattenInventoryByDate = flatten(inventoryMap[dateKey]);
			}

			const minPriceInv = flattenInventoryByDate.reduce(
				(current, prev) => {
					return priceOf(current) < priceOf(prev) ? current : prev;
				},
				{},
			);
			minInventoryMap = minInventoryMap.set(dateKey, minPriceInv);
		});
		setMinInventoryMap(minInventoryMap);
		return minInventoryMap;
	}, [pricing, tourId]);

	const getMedianPrice = () => {
		const priceList = new Set();
		minInventoryMap.forEach(inv => {
			const price = priceOf(inv);
			priceList.add(price);
		});
		let median = arrayMedian([...priceList]);

		// Don't show the only price as discounted
		if (priceList.size === 1) median -= 1;
		return median;
	};

	const getInventoryStats = () => {
		const monthWiseCount = {};
		let maxInvInAMonth = 0,
			totalInvs = 0;

		minInventoryMap.forEach((inv, date) => {
			const month = formatInMonthTitleFormat(date);
			let count = monthWiseCount[month];
			totalInvs++;
			if (count) {
				monthWiseCount[month] = ++count;
			} else {
				monthWiseCount[month] = 1;
			}
		});

		Object.values(monthWiseCount).forEach(invsCount => {
			if (invsCount > maxInvInAMonth) maxInvInAMonth = invsCount;
		});

		return {
			totalInvs,
			maxInvInAMonth,
		};
	};

	const getCalendarType = (totalInvs, maxInvInAMonth) => {
		if (totalInvs <= MAX_INVS_IN_DATE_LIST_CAL && isDesktop)
			return CAL_TYPES.DATE_LIST_CALENDAR;
		if (maxInvInAMonth <= TOTAL_WEEK_DAYS)
			return CAL_TYPES.SEVEN_DAY_CALENDAR;
		return CAL_TYPES.REGULAR_CALENDAR;
	};

	const getDesiredFullMonthDate = (monthDate, isLastDayDate) => {
		const dateAsArray = monthDate.split('-'),
			month = dateAsArray[1],
			year = dateAsArray[0];
		return getLastAndFirstDayOfMonthAndYear(year, month, isLastDayDate);
	};

	const getAllDates = () => {
		let allDates = [];
		const { fromDate: fromDateAsString, toDate: toDateAsString } = pricing;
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

	const getDistinctMonths = dates => {
		dates = dates.map(x => formatInMonthTitleFormat(x));
		dates = new Set(dates);
		return [...dates];
	};

	const getEmptyDates = firstDate =>
		Array.from(new Array(firstDate.getDay()), (_, index) => ({
			isDummy: false,
			isEmpty: true,
			isAvailable: false,
			date: null,
			day: null,
			priceTag: null,
			key: index,
		}));

	const getDummyDates = (dates, offset) =>
		dates.map((date, index) => ({
			isDummy: true,
			isEmpty: false,
			isAvailable: false,
			day: null,
			date: format(date, 'yyyy-mm-dd'),
			priceTag: null,
			key: index + offset,
		}));

	const getMonthDateList = (month, allDates) => {
		const { priceProfileMap, currency } = pricing;
		const monthDates = allDates.filter(
			x => formatInMonthTitleFormat(x) === month,
		);
		const dummyEmptyObjects = getEmptyDates(monthDates[0]);
		const dummyEmptyListsLength = dummyEmptyObjects.length;
		// if inventorymap isn't available just return dummy dates
		if (!minInventoryMap) {
			return dummyEmptyObjects.concat(
				[],
				getDummyDates(monthDates, dummyEmptyListsLength),
			);
		}
		// slice the complete date list if the month has no inventory available
		let sliceCount = 0;
		monthDates.forEach(date => {
			const dateString = format(date, 'yyyy-mm-dd');
			const minInventory = minInventoryMap.get(dateString);
			if (!minInventory) sliceCount++;
		});
		const monthDatesToShow =
			sliceCount === monthDates.length
				? monthDates.slice(sliceCount)
				: monthDates;
		const emptyObjects = monthDatesToShow[0]
			? getEmptyDates(monthDatesToShow[0])
			: [];
		const dateObjects = [].concat(emptyObjects);
		const datePriceList = [...dateObjects];

		monthDatesToShow.forEach((date, index) => {
			const dateString = format(date, 'yyyy-mm-dd');
			const minInventory = minInventoryMap.get(dateString);
			const priceTag = getPriceTag(
				minInventory,
				priceProfileMap,
				currency,
			);
			const key = index + emptyObjects.length;
			const day = formatToDay(moment(date));
			datePriceList.push({
				isDummy: false,
				isEmpty: false,
				date: dateString,
				day,
				isAvailable: priceTag ? true : false,
				priceTag,
				key,
			});
		});

		return monthDatesToShow.length === 0 ? new Map() : datePriceList;
	};

	const getDateLists = () => {
		const allDates = getAllDates();
		const months = getDistinctMonths(allDates);
		const monthsMap = new Map();

		months.map(month => {
			const datesList = getMonthDateList(month, allDates);
			if (datesList.length > 0) monthsMap.set(month, datesList);
		});

		return monthsMap;
	};

	const getMonthWiseInventoryLists = () => {
		const inventoryListsMap = new Map();
		const { priceProfileMap, currency } = pricing;

		minInventoryMap.forEach((inv, date) => {
			const priceTag = getPriceTag(inv, priceProfileMap, currency);
			const month = formatInMonthTitleFormat(date);
			let datesList = inventoryListsMap.get(month);

			if (!datesList) {
				datesList = [];
			}
			const key = date;
			const day = formatToDay(moment(date));

			datesList.push({
				date,
				day,
				isEmpty: false,
				isDummy: false,
				isAvailable: priceTag ? true : false,
				priceTag,
				key,
			});
			inventoryListsMap.set(month, datesList);
		});

		return inventoryListsMap;
	};

	const getMonthInvLists = calendarType => {
		if (
			calendarType === CAL_TYPES.SEVEN_DAY_CALENDAR ||
			calendarType === CAL_TYPES.DATE_LIST_CALENDAR
		)
			return getMonthWiseInventoryLists();
		return getDateLists();
	};

	const getDesktopComponent = (type, propsObj) => {
		switch (type) {
			case CAL_TYPES.DATE_LIST_CALENDAR:
				return <DateListCalendar {...propsObj} />;
			case CAL_TYPES.SEVEN_DAY_CALENDAR:
				return <SevenDaysCalendar {...propsObj} />;
			default:
				return <RegularCalendar {...propsObj} />;
		}
	};

	useCaptureClickOutside({ current: node }, handleClose);

	useEffect(() => {
		if (pricing) {
			computeMinInventoryMap();
		}
	}, [computeMinInventoryMap, pricing]);

	// remove window scroll when mobile calendar is open
	useEffect(() => {
		if (!isDesktop && typeof window !== 'undefined') {
			window.document?.body?.classList?.add('no-scroll');
		}
		return () => {
			window?.document?.body?.classList?.remove('no-scroll');
		};
	}, [isDesktop]);

	useEffect(() => {
		if (isDesktop && shouldScrollIntoView && node) {
			node.scrollIntoView({
				behavior: 'smooth',
				block: 'center',
			});
		}
	}, [isDesktop, node, shouldScrollIntoView]);

	if (!minInventoryMap)
		return (
			<CalendarLoader
				selfRef={getNode}
				wrapperClass={'calendar-main-wrapper'}
				isSvg={isSvg}
			/>
		);

	const medianPrice = getMedianPrice();
	const { totalInvs, maxInvInAMonth } = getInventoryStats();
	calendarType = getCalendarType(totalInvs, maxInvInAMonth);
	const inventoryListsMap = getMonthInvLists(calendarType);

	const propsObj = {
		id,
		type: calendarType,
		medianPrice,
		inventoryListsMap,
		selfRef: getNode,
		onDateSelected,
		wrapperClass: 'calendar-main-wrapper',
		hidePrice,
		sendCalendarOpenedEvent,
		sendNextClickedEvent,
		isSvg,
		selectedDate: tourId ? selectedTourDate : selectedDate,
	};

	if (isDesktop) {
		return getDesktopComponent(calendarType, propsObj);
	}

	return <MobileCalendar {...propsObj} />;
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
	changeBookingTime: setBookingTime,
	onTourChange: setBookingTourId,
	onVariantChange: setBookingVariantId,
};

export default withRouter(
	connect(mapStateToProps, mapDispatchToProps)(Calendar),
);
