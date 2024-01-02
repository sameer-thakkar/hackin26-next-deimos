import React, { useEffect } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import styled from 'styled-components';

import withCookies from 'HOC/withCookies';

import Button from 'Components/common/button';
import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import ScrollableCardList, {
	CardSlider,
} from 'Components/common/scrollableCardList';
import TourItem from 'Components/common/tourItem';

import { ChevronBordered } from 'Assets/commonSvgs';

import { trackEvent } from 'Utils/analytics';
import {
	bookingFlowPush,
	getFirstAvailableTimeAcrossTours,
	hasSingleTimeSlot,
	isSingleDateProduct,
} from 'Utils/bookingFlowUtils';
import { localDateToJsDate } from 'Utils/dateUtils';
import dayjs from 'Utils/dayjsUtil';
import { takeOutKeys } from 'Utils/gen';
import PlatformUtils from 'Utils/platformUtils';
import {
	getListingPriceFromPriceProfile,
	getPriceTag,
} from 'Utils/pricingUtils';
import { hasMultipleAvailableVariants } from 'Utils/productUtils';
import {
	getCalendarInventories,
	getHost,
	getPricing,
	getProduct,
	getSandboxID,
	getSelectedDate,
	getSelectedVariantId,
	getTourOrdering,
} from 'Utils/stateUtils';

import {
	setBookingDate,
	setBookingSlot,
	setBookingTime,
	setBookingTourId,
	setBookingVariantId,
	setTourOrdering,
} from 'Actions/booking';

import {
	BOOKING_FLOW_STAGE,
	BOOKING_FLOW_SUBSTAGE,
	FLEXIBLE_START_TIME,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

export const StyledWrapper = styled.div`
	.next-button,
	.prev-button {
		svg {
			height: 4rem;
			width: 4rem;
			fill: none;
		}
	}
	max-width: 76.3rem;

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
	product,
	pricing,
	selectedDate,
	onTourClick,
	saveTourSortingOrder,
	tourOrdering,
	setClosestAvailableDate,
	setClosestAvailableTime,
	onClosestAvailableClick,
	onVariantChange,
	clearBookingTime,
	onSlotSelect,
	onTourItemClick: parentOnTourItemClick,
	inventoryData,
	isOpenDated,
	hideVariantDetails,
	selectedVariantId,
	preventScroll,
	showVariantCardForSingleTour = false,
	gap = '1.2rem',
	isInGuidedTourPopup = false,
	fetchInventory = false,
	variantName,
}: any) => {
	/*
		In all the cases time, tour id will be taken from the tour item when we will click on it.
		In case we have single tour then we have only checkout button which will have the tour id,
		but it will then take time from selectedTime in booking which can be either TIME in normal format(18:45:00)
		in tour is of FIXED START type otherwise it will be FLEXIBLE_START_TIME, for the later case we have to now
		find out the time and select it.
		Check for case where it is Single Tour + Flexi Start
	*/
	const onCheckoutClick = (
		tourId: any,
		variantId: any,
		selectedTime?: any,
	) => {
		if (selectedTime === FLEXIBLE_START_TIME) {
			// Is Single Time Single Tour and Flexi product
			// select the first available time.
			const firstAvailStartTime = getFirstAvailableTimeAcrossTours(
				pricing,
				selectedDate,
				selectedTime,
			);
			onTourItemClick(tourId, variantId, firstAvailStartTime, true);
		} else {
			onTourItemClick(tourId, variantId, selectedTime, true);
		}
	};

	const onTourItemClick = (
		tourId: any,
		variantId: any,
		selectedDateFromCard: any,
		selectedTimeFromCard?: any,
		defaultSelection?: any,
		shallow = false,
	) => {
		const { lang, couponCode } = params;
		onTourClick(id, pricing, tourId, defaultSelection);
		onVariantChange({ id, variantId, defaultSelection });
		if (parentOnTourItemClick) parentOnTourItemClick();
		if (isOpenDated) {
			onSlotSelect({ id, pricing, tourId, time: selectedTimeFromCard });
			return;
		}
		const { inventoryMap } = pricing;
		const isSingleTimeSlot =
			pricing?.inventoryMapByTourDate?.[Number(tourId)]?.[selectedDate]
				?.length === 1;
		if (
			!(
				isSingleDateProduct(inventoryMap) ||
				!hasMultipleAvailableVariants(product) ||
				hasSingleTimeSlot(inventoryMap, selectedDate, tourId) ||
				isSingleTimeSlot
			)
		) {
			clearBookingTime({ id });
		} else {
			onSlotSelect({ id, pricing, tourId, time: selectedTimeFromCard });
		}

		if (!PlatformUtils.isDesktop()) {
			const stage = BOOKING_FLOW_STAGE.SELECT;
			const subStage = !isSingleTimeSlot && BOOKING_FLOW_SUBSTAGE.TIME;
			bookingFlowPush({
				id,
				lang,
				stage,
				subStage,
				date: selectedDateFromCard,
				tourId,
				variantId,
				couponCode,
				...(isSingleTimeSlot && { time: selectedTimeFromCard }),
				shallow: !subStage && shallow,
			});
		}
	};

	const getClosestDatesAvailable = (id: any) => {
		const { sortedInventoryDates, inventoryMap } = inventoryData;
		let isFutureDate = true;
		// @ts-expect-error TS(7034): Variable 'nextAvailableDates' implicitly has type ... Remove this comment to see the full error message
		let nextAvailableDates = [],
			// @ts-expect-error TS(7034): Variable 'prevAvailableDates' implicitly has type ... Remove this comment to see the full error message
			prevAvailableDates = [];

		sortedInventoryDates.forEach((date: any) => {
			const isAvailable =
				inventoryMap?.[date]?.availableTourIds?.includes(id);

			if (!isAvailable) return;

			if (date >= selectedDate && inventoryMap?.[date]) {
				nextAvailableDates.push(date);
			} else {
				prevAvailableDates.unshift(date); //Check for previous available inventory in case no next available inventory is present
			}
		});

		isFutureDate = !!nextAvailableDates.length;
		// @ts-expect-error TS(7005): Variable 'nextAvailableDates' implicitly has an 'a... Remove this comment to see the full error message
		const [nextAvailableDate] = nextAvailableDates;
		// @ts-expect-error TS(7005): Variable 'prevAvailableDates' implicitly has an 'a... Remove this comment to see the full error message
		const [prevAvailableDate] = prevAvailableDates;
		let closestAvailableDate = isFutureDate
			? nextAvailableDate
			: prevAvailableDate;

		if (nextAvailableDates.length && prevAvailableDates.length) {
			const selectedDateInMs = new Date(selectedDate).getTime();
			const nextAvailableDateInMs = new Date(nextAvailableDate).getTime();
			const prevAvailableDateInMs = new Date(prevAvailableDate).getTime();
			const selectedToPrevDelta = Math.abs(
				selectedDateInMs - prevAvailableDateInMs,
			);
			const selectedToNextDelta = Math.abs(
				selectedDateInMs - nextAvailableDateInMs,
			);

			if (selectedToPrevDelta > selectedToNextDelta) {
				isFutureDate = true;
				closestAvailableDate = nextAvailableDate;
			} else {
				isFutureDate = false;
				closestAvailableDate = prevAvailableDate;
			}
		}

		return {
			closestAvailableDate,
			isFutureDate,
		};
	};

	const getClosestAvailableInventory = (
		closestAvailableDate: any,
		id: any,
	) => {
		const { inventoryMap } = pricing;
		return inventoryMap?.[closestAvailableDate]?.[id]?.[0];
	};

	const getClosestAvailableInfo = (id: any) => {
		const { closestAvailableDate, isFutureDate } = getClosestDatesAvailable(
			Number(id),
		);
		if (closestAvailableDate) {
			return {
				closestAvailableDate: dayjs(
					localDateToJsDate(closestAvailableDate),
				).format('Do MMM'),
				closestAvailableInventory: getClosestAvailableInventory(
					closestAvailableDate,
					id,
				),
				closestAvailableStrDate: closestAvailableDate,
				isFutureDate,
			};
		}
		return null;
	};

	const getTourList = (pricing: any, selectedDate: any) => {
		const { inventoryMap, tourMap } = pricing;
		const allKeys = tourMap ? takeOutKeys(tourMap) : [];
		// @ts-expect-error TS(7034): Variable 'availableTours' implicitly has type 'any... Remove this comment to see the full error message
		const availableTours = [];
		let unavailableTours = [];
		if (selectedDate) {
			const inventoryByDate = inventoryMap?.[selectedDate];
			Object.keys(inventoryByDate || {}).forEach(tourIdStr => {
				const tourId = String(tourIdStr);
				const inv = inventoryByDate[tourId];
				const tour = tourMap?.[String(tourId)]?.[0];
				const variantId = tour?.variantId;
				const priceOf = (inventory: any) => {
					if (!inventory?.priceProfile)
						return Number.MAX_SAFE_INTEGER;
					return getListingPriceFromPriceProfile(
						inventory?.priceProfile,
					);
				};
				let minPriceInv = inv.reduce((current: any, prev: any) => {
					return priceOf(current) < priceOf(prev) ? current : prev;
				}, {});

				const hasOtherPrices = inv.some(
					(thisInv: any) => priceOf(thisInv) !== priceOf(minPriceInv),
				);
				const firstSlot = inv?.[0];

				availableTours.push({
					id: tourId,
					variantId,
					isAvailable: true,
					closestAvailable: null,
					tour,
					inventory: minPriceInv,
					scheduleInventory: firstSlot,
					hasOtherPrices,
				});
			});

			// @ts-expect-error TS(7005): Variable 'availableTours' implicitly has an 'any[]... Remove this comment to see the full error message
			const availableTourKeys = availableTours.map(tour => tour.id);
			const unavailableTourKeys = allKeys
				.filter(x => !availableTourKeys.includes(x))
				.sort((a, b) => Number((a as any).id) - Number((b as any).id));
			unavailableTours = unavailableTourKeys
				.map(id => {
					const tourId = String(id);
					const tour = tourMap?.[String(tourId)]?.[0];
					const variantId = tour?.variantId;
					const closestInfo = getClosestAvailableInfo(id);

					return {
						id: tourId,
						variantId,
						closestAvailable: closestInfo,
						tour,
						inventory: closestInfo
							? closestInfo.closestAvailableInventory
							: null,
						scheduleInventory: closestInfo
							? closestInfo.closestAvailableInventory
							: null,
						offer: false,
					};
				})
				.sort(
					(a, b) =>
						Number(!!b.closestAvailable) -
						Number(!!a.closestAvailable),
				);
		} else {
			return null;
		}
		// @ts-expect-error TS(7005): Variable 'availableTours' implicitly has an 'any[]... Remove this comment to see the full error message
		return availableTours.concat(unavailableTours);
	};

	const getToursHTML = (pricing: any, selectedDate: any, tourList: any) => {
		if (!tourList) return null;

		// For single tour
		if (tourList.length === 1 && !showVariantCardForSingleTour) {
			const item = tourList[0];
			return [
				item.isAvailable ? (
					<div className='checkout-button-single-tour'>
						<Button
							onClick={() =>
								onCheckoutClick(item.id, item.variantId)
							}
							styleClassName='tour-select-button'
						>
							{strings.CMN_NEXT}
						</Button>
					</div>
				) : (
					<div>
						<span>Item not available</span>
					</div>
				),
			];
		}
		// For multi tour case
		const { currency } = pricing;

		let sortedTourList;
		if (tourOrdering?.length > 0) {
			// Sort according to previous values
			sortedTourList = tourList.sort(tourSortBySavedOrder);
		} else {
			sortedTourList = tourList.sort(tourSortingLogic);
			// save sorted order in store
			saveTourSortingOrder(
				id,
				sortedTourList.map((x: any) => x.id),
			);
		}

		return sortedTourList.map(
			(
				{
					id: tourId,
					variantId,
					isAvailable,
					closestAvailable,
					tour,
					inventory,
					hasOtherPrices,
					scheduleInventory,
				}: any,
				index: number,
			) => (
				<TourItem
					id={id}
					key={`${variantId}-${tourId}`}
					tour={tour}
					variantId={variantId}
					tourId={tourId}
					inventory={inventory}
					scheduleInventory={scheduleInventory}
					isAvailable={isAvailable}
					closestAvailable={closestAvailable}
					onClosestAvailableClick={onClosestAvailableClick}
					onTourItemClick={onTourItemClick}
					setClosestAvailableDate={setClosestAvailableDate}
					setClosestAvailableTime={setClosestAvailableTime}
					selectedDate={selectedDate}
					currency={currency}
					hasOtherPrices={hasOtherPrices}
					isOpenDated={isOpenDated}
					lang={params?.lang || 'en'}
					index={index}
					hideVariantDetails={hideVariantDetails}
					selectedVariantId={selectedVariantId}
					preventScroll={preventScroll}
					isInGuidedTourPopup={isInGuidedTourPopup}
					variantName={variantName}
					fetchInventory={fetchInventory}
				/>
			),
		);
	};

	useEffect(() => {
		if (!pricing) return;
		const tourList = getTourList(pricing, selectedDate);
		if (!showVariantCardForSingleTour || !tourList || tourList.length > 1)
			return;
		const { id, variantId } = tourList[0];
		onTourItemClick(id, variantId, selectedDate, true);
	}, [pricing, selectedDate]);

	const tourSortBySavedOrder = (a: any, b: any) =>
		tourOrdering.findIndex((tourId: string) => tourId === a.id) -
		tourOrdering.findIndex((tourId: string) => tourId === b.id);

	/* Sorting logic:
		1. Sort by Price (if unavailable sort by next available price)
		2. If next available not present, keep at last
	*/
	const tourSortingLogic = (a: any, b: any) => {
		if (a.isAvailable && !b.isAvailable) {
			return -1; // a < b
		} else if (!a.isAvailable && b.isAvailable) {
			return 1; // a > b
		} else if (a.isAvailable && b.isAvailable) {
			// Both Available case: Sort by offer and then by price
			if (a.offer && !b.offer) {
				return -1; // a < b
			} else if (!a.offer && b.offer) {
				return 1; // a > b
			} else if ((a.offer && b.offer) || (!a.offer && !b.offer)) {
				const { currency } = pricing;
				// @ts-expect-error TS(2339): Property 'price' does not exist on type '{ price: ... Remove this comment to see the full error message
				const { price: priceOfA } = getPriceTag(a.inventory, currency);
				// @ts-expect-error TS(2339): Property 'price' does not exist on type '{ price: ... Remove this comment to see the full error message
				const { price: priceOfB } = getPriceTag(b.inventory, currency);
				// if same price then sort according to start time
				if (priceOfA === priceOfB) {
					const aStartTime = a.scheduleInventory?.startTime;
					const bStartTime = b.scheduleInventory?.startTime;
					if (aStartTime < bStartTime) {
						return -1;
					}
					return 1;
				}
				return priceOfA - priceOfB;
			}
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

	const trackCardsScroll = ({ direction }: any) => {
		trackEvent({
			eventName: 'Tour Scroll Button Clicked',
			direction: direction === 1 ? 'Next' : 'Previous',
		});
	};

	return (
		<StyledWrapper>
			{/* @ts-expect-error TS(2532): Object is possibly 'undefined'. */}
			<Conditional if={tourList?.length > 1}>
				<ScrollableCardList
					columnGap={gap}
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

const mapStateToProps = (state: any, ownProps: any) => ({
	id: ownProps.id,
	params: ownProps.router.query,
	selectedDate: getSelectedDate(state, ownProps.id),
	selectedVariantId: getSelectedVariantId(state, ownProps.id),
	tourOrdering: getTourOrdering(state, ownProps.id),
	pricing: getPricing(state, ownProps.id),
	host: getHost(state),
	hsid: getSandboxID(state),
	product: getProduct(state, ownProps.id),
	inventoryData: getCalendarInventories(state, ownProps.id),
});

const mapDispatchToProps = (dispatch: any) => ({
	onVariantChange({ id, variantId, defaultSelection }: any) {
		dispatch(
			setBookingVariantId({
				id,
				variantId: Number(variantId),
				defaultSelection,
			}),
		);
	},
	// @ts-expect-error TS(7006): Parameter 'id' implicitly has an 'any' type.
	onTourClick(id, pricing, tourId, defaultSelection) {
		dispatch(
			setBookingTourId({
				id,
				tourId: parseInt(tourId, 10),
				defaultSelection,
			}),
		);
	},
	onSlotSelect({ id, pricing, tourId, time }: any) {
		dispatch(
			setBookingSlot({
				id,
				time,
				pricing,
				tourId: parseInt(tourId, 10),
			}),
		);
	},
	saveTourSortingOrder(id: any, tourOrdering: any) {
		dispatch(setTourOrdering({ id, tourOrdering }));
	},
	setClosestAvailableDate({ id, date }: any) {
		dispatch(setBookingDate({ id, date }));
	},
	setClosestAvailableTime({ id, time }: any) {
		dispatch(setBookingTime({ id, time }));
	},
	clearBookingTime({ id }: any) {
		dispatch(setBookingTime({ id, time: null }));
	},
});

const TourWrapperSection = withRouter(
	// @ts-expect-error TS(2345): Argument of type 'typeof (Anonymous class)' is not... Remove this comment to see the full error message
	withCookies(connect(mapStateToProps, mapDispatchToProps)(TourWrapper)),
);

export default TourWrapperSection;
