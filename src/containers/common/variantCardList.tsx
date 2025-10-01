import { useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import { css } from '@headout/pixie/css';

import Button from 'Components/common/button';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import ScrollableCardList, {
	CardSlider,
} from 'Components/common/scrollableCardList';
import SkeletonLoader from 'Components/common/skeletonLoader';
import VariantCard from 'Components/common/variantCard';

import { ChevronBordered } from 'Assets/commonSvgs';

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
import { checkSelectPageExperimentEligibility } from 'Utils/select';
import { getSelectedDate, getSelectPageExperimentFlow } from 'Utils/stateUtils';

import { setExperimentTracked } from 'Actions/experiments';
import { getExperiment, getExperimentTracked } from 'Reducers/experiments';

import { ANALYTICS_PROPERTIES, SELECT_PAGE } from 'Constants/analytics';
import {
	BOOKING_FLOW_STAGE,
	BOOKING_FLOW_SUBSTAGE,
	FLEXIBLE_START_TIME,
} from 'Constants/constants';
import { EXPERIMENT_NAMES } from 'Constants/experiments';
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
	const router = useRouter();
	const previousSelectedDate = useRef<string | null>(null);
	const currentSlide = useRef<number>(0);
	const dispatch = useDispatch();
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

	const {
		selectedDate,
		isSelectPageExperimentalFlow,
		variantDescriptorsVariant,
		isVariantDescriptorsTracked,
	} = useSelector(state => ({
		selectedDate: getSelectedDate(state, id),
		isSelectPageExperimentalFlow: getSelectPageExperimentFlow(state, id),
		variantDescriptorsVariant: !checkSelectPageExperimentEligibility({
			product,
			currentUrl: router.asPath,
		})
			? getExperiment(
					state,
					EXPERIMENT_NAMES.VARIANT_DESCRIPTORS_EXPERIMENT,
			  )
			: null,
		isVariantDescriptorsTracked: getExperimentTracked(
			state,
			EXPERIMENT_NAMES.VARIANT_DESCRIPTORS_EXPERIMENT,
		),
	}));

	const [scrollToPos, setScrollPos] = useState<number | null>(null);
	const [showLoading, toggleLoading] = useState(false);

	const isLoadingInventory = useMemo(() => {
		const { inventoryMap } = pricing ?? {};
		const inventoryByDate = inventoryMap?.[selectedDate];

		return !inventoryByDate;
	}, [pricing, selectedDate]);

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

	useEffect(() => {
		if (variantDescriptorsVariant && !isVariantDescriptorsTracked) {
			trackEvent({
				eventName: SELECT_PAGE.EXPERIMENT_VIEWED,
				[ANALYTICS_PROPERTIES.EXPERIMENT_NAME]:
					EXPERIMENT_NAMES.VARIANT_DESCRIPTORS_EXPERIMENT,
				[ANALYTICS_PROPERTIES.EXPERIMENT_VARIANT]:
					variantDescriptorsVariant,
			});
			dispatch(
				setExperimentTracked(
					EXPERIMENT_NAMES.VARIANT_DESCRIPTORS_EXPERIMENT,
				),
			);
		}
	}, []);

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
		</>
	);
};

export default VariantCardList;
