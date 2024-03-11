import { useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/router';

import { TPropertiesSelectionState } from 'Containers/desktop/sharedAirportTransfers/interface';

import { getVariantId } from 'Utils/bookingFlowUtils';
import { findMatchingToursBasedOnSelection } from 'Utils/sharedAirportTransfer/filteringUtils';
import { generateTourIdPropertiesMap } from 'Utils/sharedAirportTransfer/stateTransformationUtils';
import { getInventoryMap, getPricing } from 'Utils/stateUtils';

import { setBookingTourId, setBookingVariantId } from 'Actions/booking';

import { TOUR_PROPERTY_TYPE } from 'Constants/sharedAirportTransfers';

import { ClassCard } from './card';
import { ClassCardsContainer } from './style';
import { priceOf, sortTiers } from './utils';

export const ClassCards = ({
	possibleTiers,
	selectedDate,
	selectionState,
	setSelectionState,
}: {
	possibleTiers: string[] | null;
	selectedDate: string;
	selectionState: TPropertiesSelectionState;
	setSelectionState: (state: TPropertiesSelectionState) => void;
}) => {
	const router = useRouter();
	const productId = router.query.id as string;

	const inventoryMap = useSelector(state =>
		getInventoryMap(state, productId),
	);

	const pricing = useSelector(state => getPricing(state, productId));

	const dispatch = useDispatch();

	const inventoryForDate = inventoryMap[selectedDate];

	const tourIdPropertiesMap = generateTourIdPropertiesMap(pricing?.tours);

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

	const onSelect = (tier: string) => {
		setSelectionState({ ...selectionState, TIER: tier });

		const tourId = cardsData?.find(d => d.tier === tier)?.tourId;

		const variantId = getVariantId(pricing, tourId);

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

		scrollToNextSelection(containerRef);
	};

	return (
		<ClassCardsContainer
			className='class-cards-container'
			ref={containerRef}
		>
			{cardsData?.map(
				(
					{ tier, inventory, isAvailable, hasOtherPrices, tourId },
					index,
				) => (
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
						isSelected={
							selectionState.TIER === tier ||
							!possibleTiers?.length
						}
						isFullWidth={
							possibleTiers?.length === 1 || !possibleTiers
						}
						onSelect={() => onSelect(tier as string)}
					/>
				),
			)}
		</ClassCardsContainer>
	);
};

function scrollToNextSelection(containerRef: React.RefObject<HTMLElement>) {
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
		left: 0,
		top: containerRect.bottom - windowHeight + 120,
	});
}
