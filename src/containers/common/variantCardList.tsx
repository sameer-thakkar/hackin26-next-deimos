import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import styled from 'styled-components';

import Button from 'Components/common/button';
import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import ScrollableCardList, {
	CardSlider,
} from 'Components/common/scrollableCardList';
import VariantCard from 'Components/common/variantCard';

import { ChevronBordered } from 'Assets/commonSvgs';

import { useResetScrollPos } from 'Hooks/useResetScrollPos';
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
import { getSelectedDate } from 'Utils/stateUtils';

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

const isDesktop = PlatformUtils.isDesktop();

const VariantCardList = ({
	id,
	params,
	product,
	pricing,
	onTourClick,
	setClosestAvailableDate,
	setBookingTime,
	onClosestAvailableClick,
	onVariantChange,
	onSlotSelect,
	toggleAutoScrollTimeEl,
	inventoryData,
	isOpenDated,
	hideVariantDetails,
	selectedVariantId,
	preventScroll,
	showVariantCardForSingleVariant = false,
	gap = '1.2rem',
	isInGuidedTourPopup = false,
	fetchInventory = true,
	variantName,
	isPriceFetchInProgress = false,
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
			onVariantCardClick(tourId, variantId, firstAvailStartTime, true);
		} else {
			onVariantCardClick(tourId, variantId, selectedTime, true);
		}
	};

	const selectedDate = useSelector(state => getSelectedDate(state, id));

	const [scrollToPos, setScrollPos] = useState(null);
	const [resetScrollPos, toggleResetScrollPosFlag] =
		useResetScrollPos(selectedDate);

	const onVariantCardClick = (
		tourId: any,
		variantId: any,
		selectedDateFromCard: any,
		selectedTimeFromCard?: any,
		defaultSelection?: any,
		shallow = false,
	) => {
		const { lang, couponCode } = params;
		onTourClick({
			id,
			tourId: Number(tourId),
			defaultSelection,
		});
		onVariantChange({ id, variantId: Number(variantId), defaultSelection });
		if (isOpenDated) {
			onSlotSelect({
				id,
				pricing,
				tourId: Number(tourId),
				time: selectedTimeFromCard,
			});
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
			setBookingTime({ id, time: null });
		} else {
			onSlotSelect({ id, pricing, tourId, time: selectedTimeFromCard });
			if (isDesktop) setBookingTime({ id, time: selectedTimeFromCard });
		}

		if (!isDesktop) {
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
		let nextAvailableDates: any[] = [],
			prevAvailableDates: any[] = [];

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

		let isFutureDate = !!nextAvailableDates.length;
		const [nextAvailableDate] = nextAvailableDates;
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
		tourId: any,
	) => {
		const { inventoryMap } = pricing;
		return inventoryMap?.[closestAvailableDate]?.[tourId]?.[0];
	};

	const getClosestAvailableInfo = (tourId: any) => {
		const { closestAvailableDate, isFutureDate } = getClosestDatesAvailable(
			Number(tourId),
		);
		if (closestAvailableDate) {
			return {
				closestAvailableDate: dayjs(
					localDateToJsDate(closestAvailableDate),
				).format('Do MMM'),
				closestAvailableInventory: getClosestAvailableInventory(
					closestAvailableDate,
					tourId,
				),
				closestAvailableStrDate: closestAvailableDate,
				isFutureDate,
			};
		}
		return null;
	};

	const getVariantList = (pricing: any, selectedDate: any) => {
		const { inventoryMap, tourMap } = pricing;
		const allKeys = tourMap ? takeOutKeys(tourMap) : [];
		// @ts-expect-error TS(7034): Variable 'availableVariants' implicitly has type 'any... Remove this comment to see the full error message
		const availableVariants = [];
		let unavailableVariants = [];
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

				availableVariants.push({
					tourId,
					variantId,
					isAvailable: true,
					closestAvailable: null,
					tour,
					inventory: minPriceInv,
					scheduleInventory: firstSlot,
					hasOtherPrices,
				});
			});

			// @ts-expect-error TS(7005): Variable 'availableVariants' implicitly has an 'any[]... Remove this comment to see the full error message
			const availableVariantKeys = availableVariants.map(
				tour => tour.tourId,
			);
			const unavailableVariantKeys = allKeys
				.filter(x => !availableVariantKeys.includes(x))
				.sort(
					(a, b) =>
						Number((a as any).tourId) - Number((b as any).tourId),
				);

			unavailableVariants = unavailableVariantKeys.map(tourId => {
				const tour = tourMap?.[String(tourId)]?.[0];
				const variantId = tour?.variantId;
				const closestInfo = getClosestAvailableInfo(tourId);

				return {
					tourId: String(tourId),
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
			});
		} else {
			return null;
		}
		// @ts-expect-error TS(7005): Variable 'availableVariants' implicitly has an 'any[]... Remove this comment to see the full error message
		return availableVariants.concat(unavailableVariants);
	};

	const handleClosestAvailableClick = ({ tourId, closestDate }: any) => {
		if (onClosestAvailableClick) onClosestAvailableClick();

		const cardIndex =
			getVariantList(pricing, closestDate)
				// @ts-expect-error TS(2345): Argument of type 'string | undefined' is not assig... Remove this comment to see the full error message
				?.sort(variantSortingLogic)
				.findIndex(
					variantListItem => variantListItem.tourId === tourId,
				) || 0;
		// @ts-ignore
		setScrollPos(cardIndex);
	};

	const getVariantListContent = (
		pricing: any,
		selectedDate: any,
		variantList: any,
	) => {
		if (!variantList) return null;

		// For single variant
		if (variantList.length === 1 && !showVariantCardForSingleVariant) {
			const item = variantList[0];

			return [
				item.isAvailable ? (
					<div className='checkout-button-single-tour'>
						<Button
							onClick={() =>
								onCheckoutClick(item.tourId, item.variantId)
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

		// For multi variant
		const { currency } = pricing;

		return variantList
			.sort(variantSortingLogic)
			.map(
				(
					{
						tourId,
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
					<VariantCard
						id={id}
						key={`${variantId}-${tourId}`}
						tour={tour}
						variantId={variantId}
						tourId={tourId}
						inventory={inventory}
						scheduleInventory={scheduleInventory}
						isAvailable={isAvailable}
						closestAvailable={closestAvailable}
						handleClosestAvailableClick={
							handleClosestAvailableClick
						}
						onVariantCardClick={onVariantCardClick}
						setClosestAvailableDate={setClosestAvailableDate}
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
						toggleAutoScrollTimeEl={toggleAutoScrollTimeEl}
						isPriceFetchInProgress={isPriceFetchInProgress}
					/>
				),
			);
	};

	useEffect(() => {
		if (!pricing) return;

		const variantList = getVariantList(pricing, selectedDate);
		if (
			!showVariantCardForSingleVariant ||
			!variantList ||
			variantList.length > 1
		)
			return;
		const { id, variantId } = variantList[0];
		onVariantCardClick(id, variantId, selectedDate, true);
	}, [pricing, selectedDate]);

	// Sorting Logic
	const variantSortingLogic = (a: any, b: any) => {
		const { currency } = pricing;

		const sortByProximity = (a: any, b: any) => {
			if (!a.closestAvailable && !b.closestAvailable) {
				return 0;
			} else if (!a.closestAvailable && b.closestAvailable) {
				return 1;
			} else if (a.closestAvailable && !b.closestAvailable) {
				return -1;
			} else {
				const aDate = localDateToJsDate(
					a.closestAvailable.closestAvailableStrDate,
				);
				const bDate = localDateToJsDate(
					b.closestAvailable.closestAvailableStrDate,
				);
				const currentDate = localDateToJsDate(selectedDate);
				const aDifference = Math.abs(
					aDate.getTime() - currentDate.getTime(),
				);
				const bDifference = Math.abs(
					bDate.getTime() - currentDate.getTime(),
				);

				return aDifference - bDifference;
			}
		};

		if (a.isAvailable && !b.isAvailable) {
			return -1;
		} else if (!a.isAvailable && b.isAvailable) {
			return 1;
		} else if (a.isAvailable && b.isAvailable) {
			if (a.offer && !b.offer) {
				return -1; // a < b
			} else if (!a.offer && b.offer) {
				return 1; // a > b
			} else if ((a.offer && b.offer) || (!a.offer && !b.offer)) {
				const { price: priceOfA }: any = getPriceTag(
					a.inventory,
					currency,
				);
				const { price: priceOfB }: any = getPriceTag(
					b.inventory,
					currency,
				);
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
		} else {
			if (!a.closestAvailable && !!b.closestAvailable) {
				return 1;
			} else if (!!a.closestAvailable && !b.closestAvailable) {
				return -1;
			} else {
				const proximityComparison = sortByProximity(a, b);

				if (proximityComparison !== 0) {
					return proximityComparison;
				} else {
					const { price: priceOfA = 0 }: any =
						getPriceTag(a.inventory, currency) ?? {};
					const { price: priceOfB = 0 }: any =
						getPriceTag(b.inventory, currency) ?? {};

					return priceOfA - priceOfB;
				}
			}
		}
	};

	if (!selectedDate) {
		return <LSpan>{strings.SELECT_DATE_AND_TIME}</LSpan>;
	}

	if (!pricing) {
		return <span>Pricing object not found.</span>;
	}

	const variantList = getVariantList(pricing, selectedDate);
	const variantListContent = getVariantListContent(
		pricing,
		selectedDate,
		variantList,
	);

	const trackCardsScroll = ({ direction }: any) => {
		trackEvent({
			eventName: 'Tour Scroll Button Clicked',
			direction: direction === 1 ? 'Next' : 'Previous',
		});
	};

	return (
		<StyledWrapper>
			{/* @ts-expect-error TS(2532): Object is possibly 'undefined'. */}
			<Conditional if={variantList?.length > 1}>
				<ScrollableCardList
					columnGap={gap}
					elementsToShow={3}
					icon={<ChevronBordered />}
					flatArrows
					onScroll={trackCardsScroll}
					scrollToPos={scrollToPos}
					setScrollPos={setScrollPos}
				>
					{variantListContent}
				</ScrollableCardList>
			</Conditional>

			<Conditional if={variantListContent?.length <= 1}>
				{variantListContent}
			</Conditional>
		</StyledWrapper>
	);
};

export default VariantCardList;
