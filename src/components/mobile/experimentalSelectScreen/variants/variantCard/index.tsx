import React, { memo, useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import dynamic from 'next/dynamic';

import Conditional from 'Components/common/conditional';
import { ReactMarkdownRenderer } from 'Components/common/reactMarkdownRenderer';
import RenderOneOf from 'Components/common/renderOneOf';

import { useVariantCard } from 'Contexts/variantContext';
import { cleanupVariantInfo } from 'Utils/bookingFlowUtils';
import { isElementInViewport } from 'Utils/gen';
import { getListingPrice } from 'Utils/pricingUtils';
import { autoScrollToView } from 'Utils/scrollUtils';
import { getBooking, getPricing } from 'Utils/stateUtils';

import { setBookingTourId, setBookingVariantId } from 'Actions/booking';

import { SecondaryInclusions } from './components/inclusions/secondaryInclusions';
import { Loader } from './components/loader';
import SelectionSection from './components/selection';
import { VariantCardWrapper } from './styles';

const TimePaxBottomSheet = dynamic(() =>
	import('./components/timePaxBottomsheet').then(
		module => module.TimePaxBottomSheet,
	),
);

type Props = {
	tgid: string;
	tour: any;
	cardIndex: number;
	isSingleTour?: boolean;
};

export const VariantCard: React.FC<Props> = memo(
	({ tgid, tour, cardIndex, isSingleTour }) => {
		const cardRef = useRef<HTMLDivElement>(null);
		const { bookingStage, cardsLoading } = useVariantCard();
		const dispatch = useDispatch();

		const { pricing, booking } = useSelector(state => ({
			pricing: getPricing(state, tgid),
			booking: getBooking(state, tgid),
		}));

		const isSelected = useMemo(
			() => Number(tour?.tourId) === booking?.selectedTourId,
			[tour?.tourId, booking?.selectedTourId],
		);

		const listingPrice = useMemo(
			() =>
				getListingPrice(
					tour?.inventory,
					pricing?.currency,
					tour?.hasOtherPrices,
				),
			[tour?.inventory, pricing?.currency, tour?.hasOtherPrices],
		);
		const [isMoreDetailsExpanded, setMoreDetailsExpanded] = useState(false);

		useEffect(() => {
			let timeoutClearer: () => void;
			if (
				isSelected &&
				cardRef.current &&
				!isElementInViewport(cardRef.current, 100)
			) {
				timeoutClearer = autoScrollToView(
					cardRef.current,
					true,
					sessionStorage.getItem('fromCheckout') ? 500 : 350,
				);
				sessionStorage.removeItem('fromCheckout');
			}
			return () => timeoutClearer?.();
		}, [isSelected]);

		useEffect(() => {
			if (isSelected && (tour?.closestAvailable || !listingPrice)) {
				dispatch(
					setBookingTourId({
						id: tgid,
						tourId: null,
						defaultSelection: false,
					}),
				);
				window.scrollTo(0, 0);
			}
		}, [isSelected, listingPrice, tour?.closestAvailable, dispatch]);

		useEffect(() => {
			if (isSingleTour) {
				dispatch(
					setBookingTourId({
						id: tgid,
						tourId: Number(tour?.tourId),
						defaultSelection: false,
					}),
				);
				dispatch(
					setBookingVariantId({
						id: tgid,
						variantId: Number(tour.variantId),
						defaultSelection: false,
					}),
				);
			}
		}, [dispatch, isSingleTour, tgid, tour.tourId, tour.variantId]);

		return (
			<RenderOneOf positionalConditions={[!cardsLoading, cardsLoading]}>
				<>
					<Conditional if={bookingStage && isSelected}>
						<TimePaxBottomSheet tour={tour} tgid={tgid} />
					</Conditional>
					<VariantCardWrapper
						ref={cardRef}
						$isSelected={isSelected}
						$isAvailable={
							!(tour?.closestAvailable || !listingPrice)
						}
					>
						<SelectionSection
							isSelected={isSelected}
							booking={booking}
							tgid={tgid}
							tour={tour}
							listingPrice={listingPrice}
							isMoreDetailsExpanded={isMoreDetailsExpanded}
							cardIndex={cardIndex}
						/>

						<Conditional if={tour?.tour?.variantInfo}>
							<SecondaryInclusions
								element={cardRef.current as HTMLDivElement}
								variantName={tour?.tour?.variantName}
								setMoreDetailsExpanded={setMoreDetailsExpanded}
							>
								<ReactMarkdownRenderer
									markdown={cleanupVariantInfo(
										tour?.tour?.variantInfo,
									)}
									hasTopBorder
									externalLinkPopupHeader={
										tour?.tour?.variantName ?? ''
									}
									disableStyles
									enableExternalLinksPopup
								/>
							</SecondaryInclusions>
						</Conditional>
					</VariantCardWrapper>
				</>
				<Loader />
			</RenderOneOf>
		);
	},
);

VariantCard.displayName = 'Variant Card';
