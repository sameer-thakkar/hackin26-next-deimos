import { useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/router';

import type { TPropertiesSelectionState } from 'Containers/desktop/sharedAirportTransfers/interface';

import { getVariantId } from 'Utils/bookingFlowUtils';
import PlatformUtils from 'Utils/platformUtils';
import { findMatchingToursBasedOnSelection } from 'Utils/sharedAirportTransfer/filteringUtils';
import { generateTourIdPropertiesMap } from 'Utils/sharedAirportTransfer/stateTransformationUtils';
import {
	getBooking,
	getInventoryMap,
	getPriceFetchingStatus,
	getPricing,
	getProduct,
} from 'Utils/stateUtils';

import {
	setBookingSlot,
	setBookingTime,
	setBookingTourId,
	setBookingVariantId,
} from 'Actions/booking';

import { BOOKING_FLOW_TYPE } from 'Constants/constants';
import { TOUR_PROPERTY_TYPE } from 'Constants/sharedAirportTransfers';

import { ClassCard } from './card';
import { CardSkeletonLoader } from './skeletonLoader';
import { ClassCardsContainer } from './style';
import { priceOf, sortTiers } from './utils';
import { VariantCardsSlider } from './VariantCardsSlider';

export const ClassCards = ({
	possibleTiers,
	selectedDate,
	selectionState,
	setSelectionState,
	selectedTourId,
	setShouldAutoSelectTourId,
	isLoading,
}: {
	possibleTiers: string[] | null;
	selectedDate: string;
	selectionState: TPropertiesSelectionState;
	setSelectionState: (state: TPropertiesSelectionState) => void;
	selectedTourId?: number;
	setShouldAutoSelectTourId?: (disable: boolean) => void;
	isLoading: boolean;
}) => {
	const router = useRouter();
	const productId = router.query.id as string;

	const { inventoryMap, pricing, product } = useSelector(state => ({
		inventoryMap: getInventoryMap(state, productId),
		pricing: getPricing(state, productId),
		product: getProduct(state, productId),
		isPriceFetchInProgress: getPriceFetchingStatus(state, productId),
		filterValue: getBooking(state, productId)?.filterValue,
	}));

	const dispatch = useDispatch();

	const inventoryForDate = inventoryMap[selectedDate];

	const tourIdPropertiesMap = generateTourIdPropertiesMap(pricing?.tours);

	const isPointToPointTransfer =
		product?.flowType === BOOKING_FLOW_TYPE.POINT_TO_POINT_TRANSPORT;

	const allPreTierFilteredTourIds = findMatchingToursBasedOnSelection(
		tourIdPropertiesMap,
		{
			...selectionState,
			TIER: null,
		},
	);

	const cardsData = allPreTierFilteredTourIds
		.map(tourId => {
			const inventory = inventoryForDate?.[tourId];

			const minPriceInv = inventory?.reduce((current: any, prev: any) => {
				return priceOf(current) < priceOf(prev) ? current : prev;
			}, {});

			const hasOtherPrices = inventory?.some(
				(thisInv: any) => priceOf(thisInv) !== priceOf(minPriceInv),
			);

			return {
				tier: tourIdPropertiesMap[Number(tourId)]?.find(
					v => v.type === TOUR_PROPERTY_TYPE.TIER,
				)?.value,
				tierProperty: tourIdPropertiesMap[Number(tourId)]?.find(
					v => v.type === TOUR_PROPERTY_TYPE.TIER,
				),
				inventory: minPriceInv,
				isAvailable: !!inventory,
				hasOtherPrices,
				tourId: Number(tourId),
			};
		})
		?.sort(sortTiers);

	const selectedTierAvailable = cardsData?.find(
		({ tier }) => tier === selectionState.TIER,
	)?.isAvailable;

	useEffect(() => {
		if (!selectedTierAvailable) {
			setSelectionState({ ...selectionState, TIER: null });
		}
	}, [selectedTierAvailable]);

	const containerRef = useRef<HTMLDivElement>(null);

	if (!inventoryForDate) return null;

	const onSelect = (tier: string, cardTourId?: number) => {
		setSelectionState({ ...selectionState, TIER: tier });

		const tourId = isPointToPointTransfer
			? cardTourId
			: cardsData?.find(d => d.tier === tier)?.tourId;

		const variantId = getVariantId(pricing, tourId);

		if (!tourId) return;

		dispatch(
			setBookingTourId({
				id: productId,
				tourId,
			}),
		);

		dispatch(
			setBookingVariantId({
				id: productId,
				variantId,
			}),
		);

		dispatch(
			setBookingTime({
				id: productId,
				time: inventoryForDate?.[tourId]?.[0]?.startTime,
				defaultSelection: true,
			}),
		);

		dispatch(
			setBookingSlot({
				id: productId,
				pricing,
				time: inventoryForDate?.[tourId]?.[0]?.startTime,
				tourId: tourId ? Number(tourId) : null,
			}),
		);

		if (!isPointToPointTransfer) {
			setShouldAutoSelectTourId?.(true);
		}

		scrollIntoViewIfNeeded(containerRef);

		if (!PlatformUtils.isDesktop()) {
			return;
		}

		setTimeout(() => {
			const tourSelectionSection = document.querySelector(
				'.tour-selection-section',
			);

			tourSelectionSection?.scrollIntoView({
				behavior: 'smooth',
				block: 'nearest',
			});
		}, 350); // ~300ms is the duration of the card load animation
	};

	if (cardsData?.length > 2) {
		return (
			<VariantCardsSlider
				selectedDate={selectedDate}
				selectedTourId={selectedTourId}
				selectionState={selectionState}
				tourIdPropertiesMap={tourIdPropertiesMap}
			/>
		);
	}

	return (
		<ClassCardsContainer
			className='class-cards-container'
			ref={containerRef}
		>
			{cardsData?.map(
				(
					{
						tier,
						tierProperty,
						inventory,
						isAvailable,
						hasOtherPrices,
						tourId,
					},
					index,
				) =>
					isLoading ? (
						<CardSkeletonLoader
							key={tourId}
							isFullWidth={
								possibleTiers?.length === 1 || !possibleTiers
							}
						/>
					) : (
						<ClassCard
							index={index}
							tourId={tourId}
							key={tourId}
							tgid={productId}
							currency={pricing?.currency}
							inventory={inventory}
							isAvailable={isAvailable}
							hasOtherPrices={hasOtherPrices}
							tier={tier as string}
							tierProperty={tierProperty}
							isSelected={
								!possibleTiers?.length
									? tourId === selectedTourId && isAvailable
									: selectionState.TIER === tier
							}
							isFullWidth={
								possibleTiers?.length === 1 || !possibleTiers
							}
							onSelect={() => {
								onSelect(tier as string, tourId);
							}}
						/>
					),
			)}
		</ClassCardsContainer>
	);
};

function scrollIntoViewIfNeeded(containerRef: React.RefObject<HTMLElement>) {
	const containerEl = containerRef?.current;

	if (!containerEl) return;

	const containerRect = containerEl.getBoundingClientRect();
	const windowHeight =
		window.innerHeight || document.documentElement.clientHeight;

	const isBelowViewport = containerRect.bottom > windowHeight;

	if (!isBelowViewport) return;

	const tourSelectionBar = document.querySelector('.tour-selection-bar');

	if (tourSelectionBar) {
		tourSelectionBar.scrollIntoView({
			behavior: 'smooth',
			block: 'nearest',
		});

		return;
	}

	window.scrollBy({
		behavior: 'smooth',
		top: containerRect.bottom - windowHeight + 120,
	});
}
