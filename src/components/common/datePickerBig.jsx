import React from 'react';
import PropTypes from 'prop-types';
import { List, Map } from 'immutable';
import DateBig from './dateBig';
import { setBookingDate } from 'Actions/booking';
import DateUtils from 'Utils/dateUtils';
import PricingUtils from 'Utils/pricingUtils';
import StateUtils from 'Utils/stateUtils';
import ProductUtils from 'Utils/productUtils';
import Gen from 'Utils/gen';
import { getLocationObjectFromRouter } from 'Utils/urlUtils';
import { PRODUCT_TAG_TYPE } from 'Constants/constants';

export class DatePickerBig extends React.Component {
	static propTypes = {
		id: PropTypes.string,
		product: PropTypes.object,
		booking: PropTypes.object,
		pricing: PropTypes.object,
		location: PropTypes.object.isRequired,
		inventoryMap: PropTypes.object,
		onDateSelected: PropTypes.func.isRequired,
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
		let allDates = new List([]);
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
		const fromDate = DateUtils.localDateToJsDate(firstDayOfMonthInventory);
		const toDate = DateUtils.localDateToJsDate(lastDayOfMonthInventory);
		let curDate = DateUtils.addDay(fromDate, 0);
		while (curDate.getTime() <= toDate.getTime()) {
			allDates = allDates.push(curDate);
			curDate = DateUtils.addDay(curDate, 1);
		}
		return allDates;
	};

	getDesiredFullMonthDate = (monthDate, isLastDayDate) => {
		const dateAsArray = monthDate.split('-');
		const month = dateAsArray[1];
		const year = dateAsArray[0];
		return DateUtils.getLastAndFirstDayOfMonthAndYear(
			year,
			month,
			isLastDayDate,
		);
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

	getDistinctMonths = dates =>
		dates
			.map(x => DateUtils.formatInMonthTitleFormat(x))
			.toOrderedSet()
			.toList();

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
			x => DateUtils.formatInMonthTitleFormat(x) === month,
		);
		const dummyEmptyObjects = new List(
			this.getEmptyDates(monthDates.first()),
		);
		const minInventoryMap = this.getMinInventoryMap();
		const dummyDateObjects = new List().concat(dummyEmptyObjects);
		if (!minInventoryMap)
			return dummyDateObjects.concat(
				new List(
					this.getDummyDates(monthDates.size, dummyEmptyObjects.size),
				),
			);
		let sliceCount = 0;
		monthDates.forEach(date => {
			const dateString = DateUtils.format(date, 'yyyy-mm-dd');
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
			? new List(this.getEmptyDates(monthDatesToShow.first()))
			: new List();
		const dateObjects = new List().concat(emptyObjects);
		return monthDatesToShow.size === 0
			? new List()
			: dateObjects.concat(
					monthDatesToShow.map((date, index) => {
						const dateString = DateUtils.format(date, 'yyyy-mm-dd');
						const minInventory = minInventoryMap.get(dateString);
						const priceTag = PricingUtils.getPriceTag(
							minInventory,
							priceProfileMap,
							currency,
						);
						const key = index + emptyObjects.size;
						return this.getDateComp(date, priceTag, key);
					}),
			  );
	};

	getDateLists = () => {
		const allDates = this.getAllDates();
		const months = this.getDistinctMonths(allDates);
		return months
			.map(month => {
				const dates = this.getMonthDateList(month, allDates);
				return { name: month, dates };
			})
			.filter(x => x.dates.size > 0);
	};

	getProcessedData = () => {
		const daysDiv = this.getDaysDiv();
		return { daysDiv, monthDateMap: this.getDateLists() };
	};

	getMinInventoryMap = () => this.minInventoryMap;

	getDateComp = (date, priceTag, key) => {
		let priceAsString = '';
		let cutPriceAsString = '';
		let isMinPriceDate = false;
		if (priceTag) {
			const { price, originalPrice, currency } = priceTag;
			priceAsString = Gen.formatPrice(
				Gen.floorPrice(price),
				currency,
				true,
			);
			cutPriceAsString =
				originalPrice > price
					? Gen.formatPrice(
							Gen.floorPrice(originalPrice),
							currency,
							true,
					  )
					: '';
			isMinPriceDate =
				price ===
				ProductUtils.getProductListingPriceValue(this.props.product);
		}
		return (
			<DateBig
				isAvailable={Boolean(priceTag)}
				dateAsString={String(date.getDate())}
				priceAsString={priceAsString}
				cutPriceAsString={cutPriceAsString}
				onClick={
					priceTag
						? () =>
								this.onDateSelected(
									DateUtils.format(date, 'yyyy-mm-dd'),
								)
						: null
				}
				isEmpty={false}
				isMinPrice={isMinPriceDate}
				key={key}
			/>
		);
	};

	getDiscountedFuturesTours = tourMap =>
		tourMap.filter(item => {
			const tags = item.getIn([0, 'tags']);
			return tags.includes(PRODUCT_TAG_TYPE.DISCOUNTED_FUTURES);
		});

	computeMinInventoryMap = () => {
		const priceOf = inventory => {
			if (!inventory) return Number.MAX_SAFE_INTEGER;
			return PricingUtils.getListingPriceFromPriceProfile(
				inventory.get('finalPriceProfile'),
			);
		};
		const { pricing } = this.props;
		const { tourMap, inventoryMap } = pricing;
		let minInventoryMap = new Map();
		const discountedFuturesTours = this.getDiscountedFuturesTours(tourMap);
		const discountedFuturesKeys = Gen.takeOutKeys(discountedFuturesTours);
		inventoryMap.forEach((tourInvMap, dateKey) => {
			const allInv = new List(tourInvMap.valueSeq().flatten(true));
			const filteredTourInventory = allInv.filter(
				inventory =>
					!discountedFuturesKeys.includes(
						String(inventory.get('tourId')),
					),
			);
			const minPriceInv = filteredTourInventory.minBy(inv =>
				priceOf(inv),
			);
			minInventoryMap = minInventoryMap.set(dateKey, minPriceInv);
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
	product: StateUtils.getProduct(state, ownProps.router.query.id),
	pricing: StateUtils.getPricing(state, ownProps.router.query.id),
	booking: StateUtils.getBooking(state, ownProps.router.query.id),
	inventoryMap: StateUtils.getInventoryMap(state, ownProps.router.query.id),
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
