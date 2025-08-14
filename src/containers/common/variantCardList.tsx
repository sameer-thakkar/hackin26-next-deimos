import { useEffect, useMemo, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import { css } from '@headout/pixie/css';

import { KnowMoreSwipeSheet } from 'Containers/mobile/reserveNowPayLater/knowMoreSwipeheet';

import Button from 'Components/common/button';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import RenderOneOf from 'Components/common/renderOneOf';
import ScrollableCardList, {
	CardSlider,
} from 'Components/common/scrollableCardList';
import SkeletonLoader from 'Components/common/skeletonLoader';
import VariantCard from 'Components/common/variantCard';
import { KnowMoreModal } from 'Components/desktop/reserveNowPayLater/knowMoreModal';

import { ChevronBordered } from 'Assets/commonSvgs';

import { useRnpl } from 'Hooks/reserveNowPayLater/useRnpl';
import usePriorityFilter from 'Hooks/usePriorityFilter';
import { useVariantOrdering } from 'Hooks/useVariantOrdering';
import { trackEvent } from 'Utils/analytics';
import {
	bookingFlowPush,
	getFirstAvailableTimeAcrossTours,
	getPropertyToursFiltered,
	hasSingleTimeSlot,
	isSingleDateProduct,
} from 'Utils/bookingFlowUtils';
import PlatformUtils from 'Utils/platformUtils';
import {
	hasMultipleAvailableVariants,
	isFilterPropertiesFlow,
	isGuidedTourFlow,
} from 'Utils/productUtils';
import { getSelectedDate, getSelectPageExperimentFlow } from 'Utils/stateUtils';
import { isFreeGuidedTourGroup } from 'Utils/tourUtils';

import {
	BOOKING_FLOW_STAGE,
	BOOKING_FLOW_SUBSTAGE,
	FLEXIBLE_START_TIME,
	FREE_GUIDED_TOUR_GROUP_EXPERIMENT,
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

	@media (max-width: 768px) {
		max-width: unset;
		${CardSlider} {
			padding: 0 1rem;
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
	isOpenDated,
	hideVariantDetails,
	selectedVariantId,
	preventScroll,
	showVariantCardForSingleVariant = false,
	gap = '1.5rem',
	fetchInventory = true,
	variantName,
	filterSelected,
	isPriceFetchInProgress = false,
	routeToNextStepOnVariantClick = true,
	filterValue,
	filterType,
	shallowRouteToNextStepOnVariantClick = false,
	pointToPointTransferState,
	isNewSelectPage = false,
}: any) => {
	const previousSelectedDate = useRef<string | null>(null);
	const currentSlide = useRef<number>(0);
	const [isKnowMoreModalVisible, setIsKnowMoreModalVisible] = useState(false);
	const showCancellationPolicyForTourId = useRef<string | number | undefined>(
		undefined,
	);

	const { getCanellationText, pricePayableToday } = useRnpl();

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
			onVariantCardClick({
				tourId,
				variantId,
				selectedTimeFromCard: firstAvailStartTime,
				defaultSelection: true,
			});
		} else {
			onVariantCardClick({
				tourId,
				variantId,
				selectedTimeFromCard: selectedTime,
				defaultSelection: true,
			});
		}
	};

	const { skipFilterSelection } = usePriorityFilter({ id });

	const selectedDate = useSelector(state => getSelectedDate(state, id));
	const isSelectPageExperimentalFlow = useSelector(state =>
		getSelectPageExperimentFlow(state, id),
	);

	const [scrollToPos, setScrollPos] = useState<number | null>(null);
	const [showLoading, toggleLoading] = useState(false);

	const isLoadingInventory = useMemo(() => {
		const { inventoryMap } = pricing ?? {};
		const inventoryByDate = inventoryMap?.[selectedDate];

		return !inventoryByDate;
	}, [pricing, selectedDate]);

	const openRnplKnowMoreModal = (tourId: string | number) => {
		setIsKnowMoreModalVisible(true);
		showCancellationPolicyForTourId.current = tourId;
		trackEvent({
			eventName: 'Select Page Drawer Open',
			'Drawer Type': 'BNPL Know More',
			'Opened Via': 'RNPL Variant Descriptor',
		});
	};

	const onVariantCardClick = ({
		tourId,
		variantId,
		selectedDateFromCard,
		selectedTimeFromCard,
		defaultSelection,
		shallow = false,
		isNextAvailableDateClicked,
	}: {
		tourId: any;
		variantId: any;
		selectedDateFromCard?: any;
		selectedTimeFromCard?: any;
		defaultSelection?: any;
		shallow?: boolean;
		isNextAvailableDateClicked?: boolean;
	}) => {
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
			(routeToNextStepOnVariantClick || !isSingleTimeSlot) &&
			tourId &&
			!isNextAvailableDateClicked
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
				shallow: shallowRouteToNextStepOnVariantClick
					? true
					: !subStage && shallow,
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
		const isFiltersFlow =
			(isFilterPropertiesFlow(product) || isGuidedTourFlow(product)) &&
			!skipFilterSelection;

		const filteredTourList =
			isFiltersFlow && !filterSelected
				? []
				: getPropertyToursFiltered({
						variantsList: sortedVariantList,
						filterSelected,
						filterType,
						pointToPointTransferState,
				  });

		if (isLoadingInventory || showLoading) {
			return Object.keys(tourMap).map((tourId: any) => {
				return (
					<SkeletonLoader
						key={tourId}
						height='26.375rem'
						width='100%'
						borderRadius='8px'
						className={css({
							background:
								'semantic.surface.light.grey.2 !important',
						})}
					/>
				);
			});
		}

		if (isFreeGuidedTourGroup(String(id))) {
			// sort the filtered variant list as per FREE_GUIDED_TOUR_GROUP_EXPERIMENT[id].variantIds
			const experiment =
				FREE_GUIDED_TOUR_GROUP_EXPERIMENT[
					String(id) as keyof typeof FREE_GUIDED_TOUR_GROUP_EXPERIMENT
				];
			if (experiment && Array.isArray(experiment.variantIds)) {
				const variantIds = experiment.variantIds as number[];
				filteredTourList.sort(
					(a: any, b: any) =>
						variantIds.indexOf(Number(a.variantId)) -
						variantIds.indexOf(Number(b.variantId)),
				);
			}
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
					variantName={variantName}
					fetchInventory={fetchInventory}
					toggleAutoScrollTimeEl={toggleAutoScrollTimeEl}
					isPriceFetchInProgress={isPriceFetchInProgress}
					filterValue={filterValue}
					filterType={filterType}
					isDesktop={isDesktop}
					toggleLoading={toggleLoading}
					isSingleTime={hasSingleTimeSlot(
						pricing.inventoryMap,
						selectedDate,
						tourId,
					)}
					openRnplKnowMoreModal={openRnplKnowMoreModal}
					isNewSelectPage={isNewSelectPage}
				/>
			),
		);
	};

	const { sortedVariantList } = useVariantOrdering({
		tgid: id,
		sortByLanguage: false,
	});

	const filteredVariantList = getPropertyToursFiltered({
		variantsList: sortedVariantList,
		filterSelected,
		filterType,
	});

	useEffect(() => {
		if (!pricing) return;

		if (
			!showVariantCardForSingleVariant ||
			!sortedVariantList ||
			sortedVariantList.length > 1
		)
			return;
		const { id, variantId } = sortedVariantList[0];
		onVariantCardClick({
			tourId: id,
			variantId,
			selectedDateFromCard: selectedDate,
			selectedTimeFromCard: true,
		});
	}, [pricing, selectedDate]);

	useEffect(() => {
		if (
			!selectedVariantId ||
			previousSelectedDate.current === selectedDate
		) {
			previousSelectedDate.current = null;
			return;
		}
		if (
			!previousSelectedDate.current &&
			selectedDate &&
			selectedVariantId
		) {
			previousSelectedDate.current = selectedDate;
		}
		const selectedVariantIdx = filteredVariantList.findIndex(
			(variant: any) => variant.variantId === selectedVariantId,
		);
		if (
			(isDesktop
				? selectedVariantIdx < currentSlide.current ||
				  selectedVariantIdx > currentSlide.current + 2
				: selectedVariantId !== currentSlide.current) &&
			filteredVariantList[selectedVariantIdx]?.isAvailable
		)
			setScrollPos(selectedVariantIdx);
		if (!filteredVariantList[selectedVariantIdx]?.isAvailable)
			setScrollPos(0);
		if (selectedVariantId) previousSelectedDate.current = selectedDate;
	}, [selectedDate, selectedVariantId]);

	if (!selectedDate) {
		return <LSpan>{strings.SELECT_DATE_AND_TIME}</LSpan>;
	}

	if (!pricing) {
		return <span>Pricing object not found.</span>;
	}

	const variantListContent = getVariantListContent(
		pricing,
		selectedDate,
		filteredVariantList,
	);

	const trackCardsScroll = ({ direction }: any) => {
		trackEvent({
			eventName: 'Tour Scroll Button Clicked',
			direction: direction === 1 ? 'Next' : 'Previous',
		});
	};

	if (variantListContent?.length <= 1 && !showVariantCardForSingleVariant)
		return <StyledWrapper>{variantListContent}</StyledWrapper>;

	return (
		<>
			<StyledWrapper>
				<ScrollableCardList
					columnGap={gap}
					elementsToShow={3}
					icon={<ChevronBordered />}
					flatArrows
					onScroll={trackCardsScroll}
					scrollToPos={scrollToPos}
					setScrollPos={setScrollPos}
					currentSlide={currentSlide}
					isSelectPageExperimentalFlow={
						isSelectPageExperimentalFlow?.desktop
					}
				>
					{variantListContent}
				</ScrollableCardList>
			</StyledWrapper>
			<RenderOneOf
				positionalConditions={[
					isDesktop && isKnowMoreModalVisible,
					!isDesktop,
				]}
			>
				<KnowMoreModal
					onClose={() => {
						trackEvent({
							eventName: 'Select Page Drawer Closed',
							'Drawer Type': 'BNPL Know More',
						});

						showCancellationPolicyForTourId.current = undefined;
						setIsKnowMoreModalVisible(false);
					}}
					cancellationText={getCanellationText(
						showCancellationPolicyForTourId.current,
					)}
					pricePayableToday={pricePayableToday}
				/>
				<KnowMoreSwipeSheet
					isOpen={isKnowMoreModalVisible}
					onClose={() => {
						trackEvent({
							eventName: 'Select Page Drawer Closed',
							'Drawer Type': 'BNPL Know More',
						});
						setIsKnowMoreModalVisible(false);
						showCancellationPolicyForTourId.current = undefined;
					}}
					tourId={showCancellationPolicyForTourId.current}
				/>
			</RenderOneOf>
		</>
	);
};

export default VariantCardList;
