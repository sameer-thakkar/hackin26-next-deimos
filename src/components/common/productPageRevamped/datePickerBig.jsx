import React from 'react';
import PropTypes from 'prop-types';
import DateBig from 'Components/desktop/productPageRevamped/dateBig.jsx';
import { setBookingDate } from 'Actions/booking';
import {
	addDay,
	format,
	formatInMonthTitleFormat,
	getLastAndFirstDayOfMonthAndYear,
	localDateToJsDate,
} from 'Utils/dateUtils';
import {
	getListingPriceFromPriceProfile,
	getPriceTag,
} from 'Utils/pricingUtils';
import {
	getBooking,
	getInventoryMap,
	getPricing,
	getProduct,
} from 'Utils/stateUtils';
import { getProductListingPriceValue } from 'Utils/productUtils';
import { floorPrice, takeOutKeys, flatten } from 'Utils/gen';
import { getLocationObjectFromRouter } from 'Utils/urlUtils';
import { PRODUCT_TAG_TYPE } from 'Constants/constants';

export class DatePickerBig extends React.Component {
	static propTypes = {
		id: PropTypes.string,
		product: PropTypes.object,
		booking: PropTypes.object,
		pricing: PropTypes.object,
		location: PropTypes.object,
		inventoryMap: PropTypes.object,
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
	};

	state = { minInventoryMap: null };

	getAllDates = () => {
		let allDates = [];
		const {
			fromDate: fromDateAsString,
			toDate: toDateAsString,
		} = this.props.pricing;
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
		while (curDate.getTime() <= toDate.getTime()) {
			allDates.push(curDate);
			curDate = addDay(curDate, 1);
		}
		return allDates;
	};

	getDesiredFullMonthDate = (monthDate, isLastDayDate) => {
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

	getDistinctMonths = dates => dates.map(x => formatInMonthTitleFormat(x));

	getEmptyDates = firstDate =>
		Array.from(new Array(firstDate.getDay()), (_, index) => (
			<DateBig isAvailable={false} isEmpty={true} key={index} />
		));

	getDummyDates = (n, offset) =>
		Array.from(new Array(n), (_, index) => (
			<div className='date-big-wrapper dummy' key={index + offset} />
		));

	getMonthDateList = (month, allDates) => {
		const { priceProfileMap, currency } = this.props.pricing;
		const monthDates = allDates.filter(
			x => formatInMonthTitleFormat(x) === month,
		);
		const dummyEmptyObjects = this.getEmptyDates(monthDates?.[0]);
		const minInventoryMap = this.getMinInventoryMap();
		const dummyDateObjects = [].concat(dummyEmptyObjects);
		if (!minInventoryMap)
			return dummyDateObjects.concat(
				this.getDummyDates(monthDates.length, dummyEmptyObjects.length),
			);
		let sliceCount = 0;
		monthDates.forEach(date => {
			const dateString = format(date, 'yyyy-mm-dd');
			const minInventory = minInventoryMap?.[dateString];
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
		const dateObjects = [].concat(emptyObjects);
		return monthDatesToShow.length === 0
			? []
			: dateObjects.concat(
					monthDatesToShow.map((date, index) => {
						const dateString = format(date, 'yyyy-mm-dd');
						const minInventory = minInventoryMap?.[dateString];
						const priceTag = getPriceTag(
							minInventory,
							priceProfileMap,
							currency,
						);
						const key = index + emptyObjects.length;
						return this.getDateComp(date, priceTag, key);
					}),
			  );
	};

	getDateLists = () => {
		const allDates = this.getAllDates();
		const months = [...new Set(this.getDistinctMonths(allDates))];
		return months
			.map(month => {
				const dates = this.getMonthDateList(month, allDates);
				return { name: month, dates };
			})
			.filter(x => x.dates.length > 0);
	};

	getMinInventoryMap = () => this.minInventoryMap;

	getDateComp = (date, priceTag, key) => {
		let displayPrice;
		let displayCutPrice;
		let displayCurrency;
		let isMinPriceDate = false;
		if (priceTag) {
			const { price, originalPrice, currency } = priceTag;
			displayCurrency = currency;
			displayPrice = floorPrice(price);
			displayCutPrice =
				originalPrice > price ? floorPrice(originalPrice) : null;
			isMinPriceDate =
				price === getProductListingPriceValue(this.props.product);
		}
		return (
			<DateBig
				isAvailable={Boolean(priceTag)}
				dateAsString={String(date.getDate())}
				price={displayPrice}
				cutPrice={displayCutPrice}
				currency={displayCurrency}
				onClick={
					priceTag
						? () => this.onDateSelected(format(date, 'yyyy-mm-dd'))
						: null
				}
				isEmpty={false}
				isMinPrice={isMinPriceDate}
				key={key}
			/>
		);
	};

	getDiscountedFuturesTours = tourMap =>
		Object.keys(tourMap).filter(tourId => {
			const item = tourMap[tourId];
			const tags = item?.[0]?.tags;
			return tags?.includes(PRODUCT_TAG_TYPE.DISCOUNTED_FUTURES);
		});

	computeMinInventoryMap = () => {
		const priceOf = inventory => {
			if (!inventory) return Number.MAX_SAFE_INTEGER;
			return getListingPriceFromPriceProfile(
				inventory?.finalPriceProfile,
			);
		};
		const { pricing } = this.props;
		const { tourMap, inventoryMap } = pricing;
		let minInventoryMap = {};
		const discountedFuturesTours = this.getDiscountedFuturesTours(tourMap);
		const discountedFuturesKeys = takeOutKeys(discountedFuturesTours);
		Object.keys(inventoryMap).forEach(dateKey => {
			const allInv = flatten(inventoryMap[dateKey]);
			const filteredTourInventory = allInv.filter(
				inventory =>
					!discountedFuturesKeys.includes(String(inventory?.tourId)),
			);
			minInventoryMap = {
				...minInventoryMap,
				[dateKey]: filteredTourInventory.reduce((current, prev) => {
					return priceOf(current) < priceOf(prev) ? current : prev;
				}, {}),
			};
		});
		this.setState({ minInventoryMap });
		this.minInventoryMap = minInventoryMap;
	};

	goToNextPage(date) {
		// Both mobile and desktop have different implementation of this function
		this.props.goToNextStage(date);
	}
}

export const mapStateToProps = (state, ownProps) => ({
	product: getProduct(state, ownProps.router.query.id),
	pricing: getPricing(state, ownProps.router.query.id),
	booking: getBooking(state, ownProps.router.query.id),
	inventoryMap: getInventoryMap(state, ownProps.router.query.id),
	location: getLocationObjectFromRouter(
		ownProps.router.query,
		ownProps.router.pathname,
		ownProps.router.asPath,
	),
});

export const mapDispatchToProps = dispatch => ({
	onDateSelected(product, date) {
		const { id } = product;
		dispatch(setBookingDate({ id, date }));
	},
});

export default DatePickerBig;
