import React from 'react';
import { withRouter } from 'next/router';
import withCookies from 'HOC/withCookies';
import { connect } from 'react-redux';
import PropTypes from 'prop-types';
import { List } from 'immutable';
import {
	setBookingDate,
	setBookingSlot,
	setBookingTime,
	setBookingTourId,
	setVariantOrdering,
} from 'Actions/booking';
import { strings } from 'Constants/strings';
import VariantItem from 'Components/desktop/variantItem';
import Button from 'Components/common/button';
import {
	BOOKING_FLOW_STAGE,
	FLEXIBLE_START_TIME,
	PRODUCT_TAG_TYPE,
} from 'Constants/constants';
import {
	getHost,
	getPricing,
	getSelectedDate,
	getSelectedTime,
	getVariantOrdering,
} from 'Utils/stateUtils';
import {
	compareTime,
	format,
	getHumanReadableTime,
	localDateToJsDate,
} from 'Utils/dateUtils';
import { log } from 'Utils/logUtils';
import { getPriceTag } from 'Utils/pricingUtils';
import {
	bookingFlowPush,
	getDiscountedFuturesTours,
	getFirstAvailableTimeAcrossVariants,
	getFlexiTours,
} from 'Utils/bookingFlowUtils';
import { removeSubArrayFromArray, takeOutKeys } from 'Utils/gen';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import { getCancellationInsuranceTours } from 'Utils/variantUtils';

class VariantWrapper extends React.Component {
	static propTypes = {
		id: PropTypes.string.isRequired,
		params: PropTypes.object.isRequired,
		pricing: PropTypes.object,
		selectedDate: PropTypes.string,
		selectedTime: PropTypes.string,
		onVariantClick: PropTypes.func.isRequired,
		saveVariantSortingOrder: PropTypes.func.isRequired,
		variantOrdering: PropTypes.instanceOf(List),
		setNextAvailableDate: PropTypes.func,
		setNextAvailableTime: PropTypes.func,
		host: PropTypes.string.isRequired,
		isDiscountedFutureProduct: PropTypes.func,
		onDateChange: PropTypes.func,
		onTimeChange: PropTypes.func,
		cookies: PropTypes.object.isRequired,
	};

	/*
		In all the cases time, variant id will be taken from the variant item when we will click on it.
		In case we have single variant then we have only checkout button which will have the variant id,
		but it will then take time from selectedTime in booking which can be either TIME in normal format(18:45:00)
		in variant is of FIXED START type otherwise it will be FLEXIBLE_START_TIME, for the later case we have to now
		find out the time and select it.
		Check for case where it is Single Variant + Flexi Start
	*/
	onCheckoutClick = (variantId, selectedTime) => {
		if (selectedTime === FLEXIBLE_START_TIME) {
			// Is Single Time Single Variant and Flexi product
			// select the first available time.
			const { pricing, selectedDate } = this.props;
			const firstAvailStartTime = getFirstAvailableTimeAcrossVariants(
				pricing,
				selectedDate,
				selectedTime,
			);
			this.onVariantItemClick(variantId, firstAvailStartTime);
		} else {
			this.onVariantItemClick(variantId, selectedTime);
		}
	};

	onVariantItemClick = (
		variantId,
		selectedTimeFromCard,
		selectedDateFromCard,
	) => {
		const {
			id,
			pricing,
			params: { lang },
			onVariantClick,
			selectedDate,
			selectedTime,
			isDiscountedFutureProduct,
			onDateChange,
			onTimeChange,
		} = this.props;
		if (isDiscountedFutureProduct) {
			onDateChange({ id, date: selectedDateFromCard });
			onTimeChange({ id, time: selectedTimeFromCard });
		}
		if (selectedTimeFromCard) {
			onVariantClick(id, selectedTimeFromCard, pricing, variantId);
			const stage = BOOKING_FLOW_STAGE.CHECKOUT;
			bookingFlowPush({
				id,
				lang,
				stage,
				date: selectedDate,
				time: selectedTime,
				variantId,
			});
		} else {
			log('Time not selected!');
		}
	};

	getNextDatesAvailable = id => {
		const { selectedDate, pricing } = this.props;
		const { sortedInventoryDates, inventoryMap } = pricing;
		let nextDatesAvailable = new List();
		sortedInventoryDates.forEach(date => {
			if (date >= selectedDate && inventoryMap.hasIn([date, id])) {
				const isAvailable = inventoryMap.getIn([date, id]).size > 0;
				nextDatesAvailable = isAvailable
					? nextDatesAvailable.push(date)
					: nextDatesAvailable;
			}
		});
		return nextDatesAvailable;
	};

	setNextAvailableTime = (nextDatesAvailable, id) => {
		const {
			pricing: { inventoryMap },
			selectedTime,
			selectedDate,
		} = this.props;
		let nextAvailableDate = '';
		let nextAvailableTime = '';
		let isNextAvailableTime = false;
		nextDatesAvailable.some(date => {
			const availableTimeSlots = inventoryMap.getIn([date, id]).size;
			[...Array(availableTimeSlots)].some((_, i) => {
				const availableTime = inventoryMap.getIn([
					date,
					id,
					i,
					'startTime',
				]);
				nextAvailableTime = availableTime;
				if (
					compareTime(availableTime, selectedTime, selectedDate) ||
					date !== selectedDate ||
					selectedTime === FLEXIBLE_START_TIME
				) {
					isNextAvailableTime = true;
					return true;
				}
				return false;
			});
			nextAvailableDate = date;
			return isNextAvailableTime;
		});
		if (
			nextAvailableDate === selectedDate &&
			!compareTime(nextAvailableTime, selectedTime, selectedDate) &&
			selectedTime !== FLEXIBLE_START_TIME
		) {
			nextAvailableTime = '';
			nextAvailableDate = '';
		}
		return { nextAvailableDate, nextAvailableTime };
	};

	getNextAvailableInventory = (nextAvailableDate, id) => {
		const {
			pricing: { inventoryMap },
		} = this.props;
		return inventoryMap.getIn([nextAvailableDate, id, 0]);
	};

	getNextAvailableInfo = id => {
		const nextDatesAvailable = this.getNextDatesAvailable(id);
		if (nextDatesAvailable.size > 0) {
			const nextAvailableInfo = this.setNextAvailableTime(
				nextDatesAvailable,
				id,
			);
			let { nextAvailableDate, nextAvailableTime } = nextAvailableInfo;
			const nextAvailableDateInfo = nextAvailableDate;
			const nextAvailableJsTime = nextAvailableTime;
			const nextAvailableJsDate = nextAvailableDate;
			if (nextAvailableTime && nextAvailableDate) {
				nextAvailableDate = format(
					localDateToJsDate(nextAvailableDate),
					'ddd, mmm dd',
				);
				nextAvailableTime = getHumanReadableTime(nextAvailableTime);
				return {
					nextAvailableDate,
					nextAvailableTime,
					nextAvailableInventory: this.getNextAvailableInventory(
						nextAvailableDateInfo,
						id,
					),
					nextAvailableJsTime,
					nextAvailableJsDate,
				};
			}
		}
		return null;
	};

	getVariantList = (
		pricing,
		selectedDate,
		selectedTime,
		isDiscountedFutureProduct,
	) => {
		// Todo: Fix this. This function can be simplified now since we no longer need to sort these.
		const { inventoryMap, inventoryMapByDateTime, tourMap } = pricing;
		const allTourKeys = tourMap ? takeOutKeys(tourMap) : [];
		const availableVariants = [];
		let unavailableVariants = [];
		const discountedFuturesTours = getDiscountedFuturesTours(tourMap);
		const cancellationInsuranceTours = getCancellationInsuranceTours(
			tourMap,
		);
		const discountedFuturesKeys = takeOutKeys(discountedFuturesTours);
		const allKeys = removeSubArrayFromArray(
			allTourKeys,
			discountedFuturesKeys.concat(cancellationInsuranceTours),
		);
		if (selectedDate && selectedTime && !isDiscountedFutureProduct) {
			const datedInventory = inventoryMap.get(selectedDate);
			if (
				selectedTime === FLEXIBLE_START_TIME ||
				getFlexiTours(tourMap)?.size > 1
			) {
				const flexiTours = getFlexiTours(tourMap);
				const tourIdsWithFlexibleTime = flexiTours
					? takeOutKeys(flexiTours)
					: [];
				datedInventory
					.filter(
						x =>
							tourIdsWithFlexibleTime.indexOf(
								String(x.getIn([0, 'tourId'])),
							) !== -1,
					)
					.forEach(inv => {
						const variantId = String(inv.getIn([0, 'tourId']));
						const tour = tourMap.getIn([variantId, 0]);
						const { tags, id: tourId } = tour;
						if (
							!tags.includes(
								PRODUCT_TAG_TYPE.DISCOUNTED_FUTURES,
							) &&
							cancellationInsuranceTours.indexOf(
								`${String(tourId)}`,
							) === -1
						) {
							availableVariants.push({
								id: variantId,
								isAvailable: true,
								nextAvailable: null,
								tour,
								inventory: inv.get(0),
							});
						}
					});
			} else {
				const filteredInventoryByTime = inventoryMapByDateTime.hasIn([
					selectedDate,
					selectedTime,
				])
					? inventoryMapByDateTime.getIn([selectedDate, selectedTime])
					: new List();
				if (filteredInventoryByTime) {
					filteredInventoryByTime.forEach(inv => {
						const variantId = String(inv.get('tourId'));
						const tour = tourMap.getIn([variantId, 0]);
						const { tags, id: tourId } = tour;
						if (
							!tags.includes(
								PRODUCT_TAG_TYPE.DISCOUNTED_FUTURES,
							) &&
							cancellationInsuranceTours.indexOf(
								`${String(tourId)}`,
							) === -1
						) {
							availableVariants.push({
								id: variantId,
								isAvailable: true,
								nextAvailable: null,
								tour,
								inventory: inv,
							});
						}
					});
				}
			}
			const availableVariantKeys = availableVariants.map(
				variant => variant.id,
			);
			const unavailableVariantKeys = allKeys
				.filter(x => !availableVariantKeys.includes(x))
				.sort((a, b) => Number(a.id) - Number(b.id));

			unavailableVariants = unavailableVariantKeys
				.map(id => {
					const variantId = String(id);
					const tour = tourMap.getIn([variantId, 0]);
					const nextInfo = this.getNextAvailableInfo(id);
					return {
						id: variantId,
						isAvailable: false,
						isNextAvailable: !!nextInfo,
						nextAvailable: {
							nextAvailableDate: nextInfo
								? nextInfo.nextAvailableDate
								: null,
							nextAvailableTime: nextInfo
								? nextInfo.nextAvailableTime
								: null,
							nextAvailableJsTime: nextInfo
								? nextInfo.nextAvailableJsTime
								: null,
							nextAvailableJsDate: nextInfo
								? nextInfo.nextAvailableJsDate
								: null,
						},
						tour,
						inventory: nextInfo
							? nextInfo.nextAvailableInventory
							: null,
					};
				})
				.sort(
					(a, b) =>
						Number(b.isNextAvailable) - Number(a.isNextAvailable),
				);
		} else if (isDiscountedFutureProduct) {
			discountedFuturesKeys.forEach(id => {
				const tour = tourMap.getIn([id, 0]);
				let inventory = null;
				inventoryMap.forEach(inv => {
					if (inv.has(id)) {
						inventory = inv.getIn([id, 0]);
						return false;
					}
					return true;
				});
				availableVariants.push({
					id,
					isAvailable: true,
					nextAvailable: null,
					tour,
					inventory,
				});
			});
		} else {
			return null;
		}
		return availableVariants.concat(unavailableVariants);
	};

	/*
		This function should return any information which we want
		from other variants so that current variant can have styles
		which depends on other variants.
		For eg: if any of the variants has limitedSeats then we would
		need some empty space in variants where we have a lot of seats
		but we don't want to show only 5 seats left
	*/
	getCustomStyles = variantList => {
		let maxNameLength = 0;
		let limitedSeats = false;
		let isSomeVariantUnavailable = false;
		variantList.forEach(
			({ isAvailable, tour, inventory, nextAvailable }) => {
				const { name } = tour;
				if (isAvailable) {
					if (
						inventory &&
						inventory.get('remaining') < 10 &&
						inventory.get('availability') === 'LIMITED'
					) {
						limitedSeats = true;
					}
				}
				// Checking values inside nextAvailable object since {} will return true
				if (
					!isAvailable &&
					nextAvailable &&
					nextAvailable.nextAvailableTime &&
					nextAvailable.nextAvailableDate
				) {
					isSomeVariantUnavailable = true;
				}
				maxNameLength = Math.max(name.length, maxNameLength);
			},
		);

		// Calculating name div height
		let maxHeight = Math.ceil(maxNameLength / 20);
		if (maxHeight > 0) {
			maxHeight = `${maxHeight * 2}em`;
		} else {
			maxHeight = 'auto';
		}
		return {
			nameHeight: maxHeight,
			limitedSeats,
			isSomeVariantUnavailable,
		};
	};

	getVariantsHTML = (
		selectedDate,
		pricing,
		selectedTime,
		isDiscountedFutureProduct,
	) => {
		const variantList = this.getVariantList(
			pricing,
			selectedDate,
			selectedTime,
			isDiscountedFutureProduct,
		);
		// For single variant
		if (variantList.length === 1) {
			const item = variantList[0];
			return item.isAvailable ? (
				<div className='checkout-button-single-variant'>
					<Button
						onClick={() =>
							this.onCheckoutClick(item.id, selectedTime)
						}
						styleClassName='variant-select-button'
					>
						{strings.CMN_NEXT}
					</Button>
				</div>
			) : (
				<div>
					<span>Item not available</span>
				</div>
			);
		}
		// For multi variant case
		const { currency, priceProfileMap } = pricing;
		const customStyle = this.getCustomStyles(variantList);
		// Sort variant list
		const {
			id,
			variantOrdering,
			saveVariantSortingOrder,
			setNextAvailableDate,
			setNextAvailableTime,
		} = this.props;
		let sortedVariantList;
		if (variantOrdering?.size > 0) {
			// Sort according to previous values
			sortedVariantList = variantList.sort(this.variantSortBySavedOrder);
		} else {
			sortedVariantList = variantList.sort(this.variantSortingLogic);
			// save sorted order in store
			saveVariantSortingOrder(
				id,
				sortedVariantList.map(x => x.id),
			);
		}
		return sortedVariantList.map(
			({
				id: variantId,
				isAvailable,
				nextAvailable,
				tour,
				inventory,
			}) => (
				<VariantItem
					id={id}
					key={tour}
					tour={tour}
					inventory={inventory}
					isAvailable={isAvailable}
					nextAvailable={nextAvailable}
					variantId={variantId}
					onVariantItemClick={this.onVariantItemClick}
					setNextAvailableDate={setNextAvailableDate}
					setNextAvailableTime={setNextAvailableTime}
					selectedDate={selectedDate}
					selectedTime={selectedTime}
					currency={currency}
					priceProfileMap={priceProfileMap}
					customStyle={customStyle}
				/>
			),
		);
	};

	variantSortBySavedOrder = (a, b) =>
		this.props.variantOrdering.findIndex(variantId => variantId === a.id) -
		this.props.variantOrdering.findIndex(variantId => variantId === b.id);

	/* Sorting logic:
		1. Sort by Price (if unavailable sort by next available price)
		2. If next available not present, keep at last
	*/
	variantSortingLogic = (a, b) => {
		if (a.isAvailable && !b.isAvailable) {
			return -1; // a < b
		} else if (!a.isAvailable && b.isAvailable) {
			return 1; // // a > b
		} else if (a.isAvailable && b.isAvailable) {
			// Both Available case: Sort by price
			const { currency, priceProfileMap } = this.props.pricing;
			const { price: priceOfA } = getPriceTag(
				a.inventory,
				priceProfileMap,
				currency,
			);
			const { price: priceOfB } = getPriceTag(
				b.inventory,
				priceProfileMap,
				currency,
			);
			// if same price then sort according to start time
			if (priceOfA === priceOfB) {
				const aStartTime = a.inventory.get('startTime');
				const bStartTime = b.inventory.get('startTime');
				if (aStartTime < bStartTime) {
					return -1;
				}
				return 1;
			}
			return priceOfA - priceOfB;
		}
		// both inventory unavailable case, assume equal, no sorting logic
		return 0;
	};

	render() {
		const {
			selectedDate,
			pricing,
			selectedTime,
			isDiscountedFutureProduct,
		} = this.props;
		if ((!selectedDate || !selectedTime) && !isDiscountedFutureProduct) {
			return <LSpan>{strings.SELECT_DATE_AND_TIME}</LSpan>;
		}
		if (!pricing) {
			return <span>Pricing object not found.</span>;
		}
		return (
			<div className='variant-selection-page-wrapper'>
				{this.getVariantsHTML(
					selectedDate,
					pricing,
					selectedTime,
					isDiscountedFutureProduct,
				)}
			</div>
		);
	}
}

const mapStateToProps = (state, ownProps) => ({
	id: ownProps.id,
	params: ownProps.router.query,
	selectedDate: getSelectedDate(state, ownProps.id),
	selectedTime: getSelectedTime(state, ownProps.id),
	variantOrdering: getVariantOrdering(state, ownProps.id),
	pricing: getPricing(state, ownProps.id),
	host: getHost(state),
});

const mapDispatchToProps = dispatch => ({
	onVariantClick(id, time, pricing, variantId) {
		dispatch(
			setBookingSlot({
				id,
				time,
				pricing,
				tourId: parseInt(variantId, 10),
			}),
		);
		dispatch(setBookingTourId({ id, tourId: parseInt(variantId, 10) }));
	},
	saveVariantSortingOrder(id, variantOrdering) {
		dispatch(setVariantOrdering({ id, variantOrdering }));
	},
	setNextAvailableDate({ id, date }) {
		dispatch(setBookingDate({ id, date }));
	},
	setNextAvailableTime({ id, time }) {
		dispatch(setBookingTime({ id, time }));
	},
	onDateChange({ id, date }) {
		dispatch(setBookingDate({ id, date }));
	},
	onTimeChange({ id, time }) {
		dispatch(setBookingTime({ id, time }));
	},
});

const VariantWrapperSection = withRouter(
	withCookies(connect(mapStateToProps, mapDispatchToProps)(VariantWrapper)),
);

export default VariantWrapperSection;
