import { useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import Button from 'Components/common/button';
import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import ScrollableCardList, {
	CardSlider,
} from 'Components/common/scrollableCardList';
import SkeletonLoader from 'Components/common/skeletonLoader';
import VariantCard from 'Components/common/variantCard';

import { ChevronBordered } from 'Assets/commonSvgs';

import { trackEvent } from 'Utils/analytics';
import {
	bookingFlowPush,
	getFilteredVariantList,
	getFirstAvailableTimeAcrossTours,
	getLanguageToursFiltered,
	getVariantOrdering,
	hasSingleTimeSlot,
	isSingleDateProduct,
} from 'Utils/bookingFlowUtils';
import PlatformUtils from 'Utils/platformUtils';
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
			height: 2.5rem;
			width: 2.5rem;
			fill: none;
		}
	}
	max-width: 49.5rem;

	.skeleton-loader {
		box-shadow: 0px 2px 8px 0px #0000001a, 0px 0px 1px 0px #0000001a;
	}

	@media (max-width: 768px) {
		max-width: unset;
		${CardSlider} {
			padding: 0 1.5rem;
			grid-auto-columns: 15.5rem;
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
	gap = '1.5rem',
	isInGuidedTourPopup = false,
	fetchInventory = true,
	variantName,
	languageSelected,
	isPriceFetchInProgress = false,
	routeToNextStepOnVariantClick = true,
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

	const isLoadingInventory = useMemo(() => {
		const { inventoryMap } = pricing ?? {};
		const inventoryByDate = inventoryMap?.[selectedDate];

		return !inventoryByDate;
	}, [pricing, selectedDate]);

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
		const isSingleTimeSlot = hasSingleTimeSlot(
			inventoryMap,
			selectedDate,
			tourId,
		);
		if (
			!isSingleDateProduct(inventoryMap) &&
			hasMultipleAvailableVariants(product) &&
			!isSingleTimeSlot
		) {
			setBookingTime({ id, time: null });
		} else {
			onSlotSelect({ id, pricing, tourId, time: selectedTimeFromCard });
			if (isDesktop) setBookingTime({ id, time: selectedTimeFromCard });
		}

		if (
			!isDesktop &&
			(routeToNextStepOnVariantClick || !isSingleTimeSlot)
		) {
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
		const { currency, tourMap } = pricing;

		const sortedTourList = getVariantOrdering({
			pricing,
			variantList,
			selectedDate,
			sortByLanguage: false,
		});

		const filteredTourList = getLanguageToursFiltered({
			tourList: sortedTourList,
			languageSelected,
		});

		if (isLoadingInventory) {
			return Object.keys(tourMap).map((tourId: any) => {
				return (
					<SkeletonLoader
						key={tourId}
						height='26.375rem'
						width='100%'
						className='skeleton-loader'
					/>
				);
			});
		}

		return filteredTourList.map(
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
					onClosestAvailableClick={onClosestAvailableClick}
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
					isSingleTime={hasSingleTimeSlot(
						pricing.inventoryMap,
						selectedDate,
						tourId,
					)}
				/>
			),
		);
	};

	useEffect(() => {
		if (!pricing) return;

		const variantList = getFilteredVariantList({
			pricing,
			selectedDate,
			inventoryData,
		});
		if (
			!showVariantCardForSingleVariant ||
			!variantList ||
			variantList.length > 1
		)
			return;
		const { id, variantId } = variantList[0];
		onVariantCardClick(id, variantId, selectedDate, true);
	}, [pricing, selectedDate]);

	if (!selectedDate) {
		return <LSpan>{strings.SELECT_DATE_AND_TIME}</LSpan>;
	}

	if (!pricing) {
		return <span>Pricing object not found.</span>;
	}

	const variantList = getLanguageToursFiltered({
		tourList: getFilteredVariantList({
			pricing,
			selectedDate,
			inventoryData,
		}),
		languageSelected,
	});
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
			<Conditional
				if={variantList?.length > 1 || showVariantCardForSingleVariant}
			>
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
			<Conditional
				if={
					variantListContent?.length <= 1 &&
					!showVariantCardForSingleVariant
				}
			>
				{variantListContent}
			</Conditional>
		</StyledWrapper>
	);
};

export default VariantCardList;
