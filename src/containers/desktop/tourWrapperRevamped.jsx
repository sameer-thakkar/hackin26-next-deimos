import React from 'react';
import styled from 'styled-components';
import { withRouter } from 'next/router';
import withCookies from 'HOC/withCookies';
import { connect } from 'react-redux';
import { List } from 'immutable';
import {
	setBookingDate,
	setBookingSlot,
	setBookingTime,
	setBookingTourId,
	setBookingVariantId,
	setTourOrdering,
} from 'Actions/booking';
import { strings } from 'Constants/strings';
import TourItem from 'Components/desktop/tourItemRevamped';
import Button from 'Components/common/button';
import {
	BOOKING_FLOW_STAGE,
	BOOKING_FLOW_SUBSTAGE,
	FLEXIBLE_START_TIME,
} from 'Constants/constants';
import {
	getHost,
	getPricing,
	getProduct,
	getSandboxID,
	getSelectedDate,
	getSelectedVariantId,
	getTourOrdering,
} from 'Utils/stateUtils';
import {
	compareTime,
	getHumanReadableTime,
	localDateToJsDate,
} from 'Utils/dateUtils';
import {
	getListingPriceFromPriceProfile,
	getPriceTag,
} from 'Utils/pricingUtils';
import { takeOutKeys } from 'Utils/gen';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import moment from 'moment';
import ScrollableCardList, {
	CardSlider,
} from 'Components/common/scrollableCardList';
import { ChevronBordered } from 'Assets/commonSvgs';
import Conditional from 'Components/common/conditional';
import {
	bookingFlowPush,
	getFirstAvailableTimeAcrossTours,
	isSingleDateProduct,
	isSingleTimeProduct,
	isSingleTourProduct,
} from 'Utils/bookingFlowUtils';
import PlatformUtils from 'Utils/platformUtils';
import { trackEvent } from 'Utils/analytics';

const StyledWrapper = styled.div`
	.next-button,
	.prev-button {
		svg {
			height: 4rem;
			width: 4rem;
			fill: none;
		}
	}
	max-width: 79.3rem;

	@media (min-width: 1024px) and (max-width: 1280px) {
		max-width: 99.125rem;
	}

	@media (min-width: 1280px) and (max-width: 1400px) {
		max-width: 88.11112rem;
	}

	@media (max-width: 768px) {
		max-width: unset;
		${CardSlider} {
			padding: 0 2.4rem;
			grid-auto-columns: 24.8rem;
		}
	}
`;

const TourWrapper = ({
	id,
	params,
	pricing,
	selectedDate,
	selectedTime,
	onTourClick,
	saveTourSortingOrder,
	tourOrdering,
	setNextAvailableDate,
	setNextAvailableTime,
	onNextAvailableClick,
	onVariantChange,
	clearBookingTime,
	onSlotSelect,
	onTourItemClick: parentOnTourItemClick,
}) => {
	/*
		In all the cases time, tour id will be taken from the tour item when we will click on it.
		In case we have single tour then we have only checkout button which will have the tour id,
		but it will then take time from selectedTime in booking which can be either TIME in normal format(18:45:00)
		in tour is of FIXED START type otherwise it will be FLEXIBLE_START_TIME, for the later case we have to now
		find out the time and select it.
		Check for case where it is Single Tour + Flexi Start
	*/
	const onCheckoutClick = (tourId, variantId, selectedTime) => {
		if (selectedTime === FLEXIBLE_START_TIME) {
			// Is Single Time Single Tour and Flexi product
			// select the first available time.
			const firstAvailStartTime = getFirstAvailableTimeAcrossTours(
				pricing,
				selectedDate,
				selectedTime,
			);
			onTourItemClick(tourId, variantId, firstAvailStartTime);
		} else {
			onTourItemClick(tourId, variantId, selectedTime);
		}
	};

	const onTourItemClick = (
		tourId,
		variantId,
		selectedDateFromCard,
		selectedTimeFromCard,
	) => {
		const { lang } = params;
		onTourClick(id, pricing, tourId);
		onVariantChange({ id, variantId });
		if (parentOnTourItemClick) parentOnTourItemClick();
		const { inventoryStructure } = pricing;
		const isSingleTimeSlot =
			pricing.getIn([
				'inventoryMapByTourDate',
				Number(tourId),
				selectedDate,
			])?.size === 1;
		if (
			!(
				isSingleDateProduct(inventoryStructure) ||
				isSingleTourProduct(inventoryStructure) ||
				isSingleTimeProduct(inventoryStructure) ||
				isSingleTimeSlot
			)
		) {
			clearBookingTime({ id });
		} else {
			onSlotSelect({ id, pricing, tourId, time: selectedTimeFromCard });
		}
		const stage = BOOKING_FLOW_STAGE.SELECT;
		const subStage = BOOKING_FLOW_SUBSTAGE.TIME;
		if (!PlatformUtils.isDesktop()) {
			bookingFlowPush({
				id,
				lang,
				stage,
				subStage,
				date: selectedDateFromCard,
				tourId,
				variantId,
			});
		}
	};

	const getNextDatesAvailable = id => {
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

	const getNextAvailableTime = (nextDatesAvailable, id) => {
		const { inventoryMap } = pricing;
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

	const getNextAvailableInventory = (nextAvailableDate, id) => {
		const { inventoryMap } = pricing;
		return inventoryMap.getIn([nextAvailableDate, id, 0]);
	};

	const getNextAvailableInfo = id => {
		const nextDatesAvailable = getNextDatesAvailable(id);
		if (nextDatesAvailable.size > 0) {
			const nextAvailableInfo = getNextAvailableTime(
				nextDatesAvailable,
				id,
			);
			let { nextAvailableDate, nextAvailableTime } = nextAvailableInfo;
			const nextAvailableDateInfo = nextAvailableDate;
			const nextAvailableJsTime = nextAvailableTime;
			const nextAvailableJsDate = nextAvailableDate;
			if (nextAvailableTime && nextAvailableDate) {
				nextAvailableDate = moment(
					localDateToJsDate(nextAvailableDate),
				).format('Do MMM');
				nextAvailableTime = getHumanReadableTime(nextAvailableTime);
				return {
					nextAvailableDate,
					nextAvailableTime,
					nextAvailableInventory: getNextAvailableInventory(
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

	const getTourList = (pricing, selectedDate) => {
		const { inventoryMap, tourMap } = pricing;
		const allKeys = tourMap ? takeOutKeys(tourMap) : [];
		const availableTours = [];
		let unavailableTours = [];
		if (selectedDate) {
			const inventoryByDate = inventoryMap.get(selectedDate);
			inventoryByDate.forEach(inv => {
				const tourId = String(inv.getIn([0, 'tourId']));
				const tour = tourMap.getIn([String(tourId), 0]);
				const variantId = tour?.get('variantId');
				const priceOf = inventory => {
					if (!inventory) return Number.MAX_SAFE_INTEGER;
					return getListingPriceFromPriceProfile(
						inventory.get('finalPriceProfile'),
					);
				};
				const minPriceInv = inv.minBy(i => priceOf(i));
				const hasOtherPrices = inv.some(
					thisInv => priceOf(thisInv) !== priceOf(minPriceInv),
				);
				const firstSlot = inv.first();

				availableTours.push({
					id: tourId,
					variantId,
					isAvailable: true,
					nextAvailable: null,
					tour,
					inventory: minPriceInv,
					scheduleInventory: firstSlot,
					hasOtherPrices,
				});
			});

			const availableTourKeys = availableTours.map(tour => tour.id);
			const unavailableTourKeys = allKeys
				.filter(x => !availableTourKeys.includes(x))
				.sort((a, b) => Number(a.id) - Number(b.id));

			unavailableTours = unavailableTourKeys
				.map(id => {
					const tourId = String(id);
					const tour = tourMap.getIn([String(tourId), 0]);
					const variantId = tour?.get('variantId');
					const nextInfo = getNextAvailableInfo(id);
					return {
						id: tourId,
						variantId,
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
						scheduleInventory: nextInfo
							? nextInfo.nextAvailableInventory
							: null,
					};
				})
				.sort(
					(a, b) =>
						Number(b.isNextAvailable) - Number(a.isNextAvailable),
				);
		} else {
			return null;
		}
		return availableTours.concat(unavailableTours);
	};

	const getToursHTML = (pricing, selectedDate, tourList) => {
		if (!tourList) return null;
		// For single tour
		if (tourList.length === 1) {
			const item = tourList[0];
			return item.isAvailable ? (
				<div className='checkout-button-single-tour'>
					<Button
						onClick={() => onCheckoutClick(item.id, item.variantId)}
						styleClassName='tour-select-button'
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
		// For multi tour case
		const { currency, priceProfileMap, inventoryStructure } = pricing;

		let sortedTourList;
		if (tourOrdering?.size > 0) {
			// Sort according to previous values
			sortedTourList = tourList.sort(tourSortBySavedOrder);
		} else {
			sortedTourList = tourList.sort(tourSortingLogic);
			// save sorted order in store
			saveTourSortingOrder(
				id,
				sortedTourList.map(x => x.id),
			);
		}

		return sortedTourList.map(
			({
				id: tourId,
				variantId,
				isAvailable,
				nextAvailable,
				tour,
				inventory,
				hasOtherPrices,
				scheduleInventory,
			}) => (
				<TourItem
					id={id}
					key={tour}
					tour={tour}
					variantId={variantId}
					tourId={tourId}
					inventory={inventory}
					scheduleInventory={scheduleInventory}
					isAvailable={isAvailable}
					nextAvailable={nextAvailable}
					onNextAvailableClick={onNextAvailableClick}
					onTourItemClick={onTourItemClick}
					setNextAvailableDate={setNextAvailableDate}
					setNextAvailableTime={setNextAvailableTime}
					selectedDate={selectedDate}
					currency={currency}
					priceProfileMap={priceProfileMap}
					inventoryStructure={inventoryStructure}
					hasOtherPrices={hasOtherPrices}
				/>
			),
		);
	};

	const tourSortBySavedOrder = (a, b) =>
		tourOrdering.findIndex(tourId => tourId === a.id) -
		tourOrdering.findIndex(tourId => tourId === b.id);

	/* Sorting logic:
		1. Sort by Price (if unavailable sort by next available price)
		2. If next available not present, keep at last
	*/
	const tourSortingLogic = (a, b) => {
		if (a.isAvailable && !b.isAvailable) {
			return -1; // a < b
		} else if (!a.isAvailable && b.isAvailable) {
			return 1; // a > b
		} else if (a.isAvailable && b.isAvailable) {
			// Both Available case: Sort by price
			const { currency, priceProfileMap } = pricing;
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
				const aStartTime = a.scheduleInventory.get('startTime');
				const bStartTime = b.scheduleInventory.get('startTime');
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

	if (!selectedDate) {
		return <LSpan>{strings.SELECT_DATE_AND_TIME}</LSpan>;
	}
	if (!pricing) {
		return <span>Pricing object not found.</span>;
	}
	const tourList = getTourList(pricing, selectedDate);
	const toursListComponent = getToursHTML(pricing, selectedDate, tourList);

	const trackCardsScroll = ({ direction }) => {
		trackEvent({
			eventName: 'Tour Scroll Button Clicked',
			direction: direction === 1 ? 'Next' : 'Previous',
		});
	};

	return (
		<StyledWrapper>
			<Conditional if={tourList?.length > 1}>
				<ScrollableCardList
					columnGap='2.3rem'
					elementsToShow={3}
					icon={<ChevronBordered />}
					flatArrows
					onScroll={trackCardsScroll}
				>
					{toursListComponent}
				</ScrollableCardList>
			</Conditional>
			<Conditional if={toursListComponent?.length <= 1}>
				{toursListComponent}
			</Conditional>
		</StyledWrapper>
	);
};

const mapStateToProps = (state, ownProps) => ({
	id: ownProps.id,
	params: ownProps.router.query,
	selectedDate: getSelectedDate(state, ownProps.id),
	selectedVariantId: getSelectedVariantId(state, ownProps.id),
	tourOrdering: getTourOrdering(state, ownProps.id),
	pricing: getPricing(state, ownProps.id),
	host: getHost(state),
	hsid: getSandboxID(state),
	product: getProduct(state, ownProps.id),
});

const mapDispatchToProps = dispatch => ({
	onVariantChange({ id, variantId }) {
		dispatch(setBookingVariantId({ id, variantId: Number(variantId) }));
	},
	onTourClick(id, pricing, tourId) {
		dispatch(setBookingTourId({ id, tourId: parseInt(tourId, 10) }));
	},
	onSlotSelect({ id, pricing, tourId, time }) {
		dispatch(
			setBookingSlot({
				id,
				time,
				pricing,
				tourId: parseInt(tourId, 10),
			}),
		);
	},
	saveTourSortingOrder(id, tourOrdering) {
		dispatch(setTourOrdering({ id, tourOrdering }));
	},
	setNextAvailableDate({ id, date }) {
		dispatch(setBookingDate({ id, date }));
	},
	setNextAvailableTime({ id, time }) {
		dispatch(setBookingTime({ id, time }));
	},
	clearBookingTime({ id }) {
		dispatch(setBookingTime({ id, time: null }));
	},
});

const TourWrapperSection = withRouter(
	withCookies(connect(mapStateToProps, mapDispatchToProps)(TourWrapper)),
);

export default TourWrapperSection;
