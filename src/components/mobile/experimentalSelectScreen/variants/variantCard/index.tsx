import React, { memo, useEffect, useMemo, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { useDispatch, useSelector } from 'react-redux';
import dynamic from 'next/dynamic';

import Conditional from 'Components/common/conditional';
import RenderOneOf from 'Components/common/renderOneOf';

import { useVariantCard } from 'Contexts/variantContext';
import { isElementInViewport } from 'Utils/gen';
import { getListingPrice } from 'Utils/pricingUtils';
import { autoScrollToView } from 'Utils/scrollUtils';
import {
	getBooking,
	getPriceFetchingStatus,
	getPricing,
} from 'Utils/stateUtils';

import { setBookingTourId } from 'Actions/booking';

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
};

export const VariantCard: React.FC<Props> = memo(
	({ tgid, tour, cardIndex }) => {
		const cardRef = useRef<HTMLDivElement>(null);
		const { bookingStage } = useVariantCard();
		const dispatch = useDispatch();

		const { pricing, booking, isPriceFetchInProgress } = useSelector(
			state => ({
				pricing: getPricing(state, tgid),
				booking: getBooking(state, tgid),
				isPriceFetchInProgress: getPriceFetchingStatus(state, tgid),
			}),
		);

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

		const [loading, setLoading] = useState<boolean>(false);
		const [isMoreDetailsExpanded, setMoreDetailsExpanded] = useState(false);

		useEffect(() => {
			setLoading(true);
			setTimeout(() => {
				setLoading(false);
			}, 300);
		}, [booking?.selectedDate]);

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

		return (
			<RenderOneOf
				positionalConditions={[
					!isPriceFetchInProgress && !loading,
					isPriceFetchInProgress || loading,
				]}
			>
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

						<SecondaryInclusions
							element={cardRef.current as HTMLDivElement}
							variantName={tour?.tour?.variantName}
							setMoreDetailsExpanded={setMoreDetailsExpanded}
						>
							<ReactMarkdown>
								{tour?.tour?.variantInfo}
							</ReactMarkdown>
						</SecondaryInclusions>
					</VariantCardWrapper>
				</>
				<Loader />
			</RenderOneOf>
		);
	},
);

VariantCard.displayName = 'Variant Card';
