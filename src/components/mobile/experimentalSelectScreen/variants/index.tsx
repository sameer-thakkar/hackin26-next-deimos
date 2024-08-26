import React, { useEffect, useMemo, useRef } from 'react';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';

import Conditional from 'Components/common/conditional';

import { useVariantOrdering } from 'Hooks/useVariantOrdering';
import { useVariantCard } from 'Contexts/variantContext';
import { getAnalyticsFlowType } from 'Utils/bookingFlowUtils';
import { triggerSelectPageEvents } from 'Utils/bookingUtils';
import { checkIsLivePricingEnabled } from 'Utils/livePricingUtils';
import { getBookPageInstructions } from 'Utils/productUtils';
import {
	getBooking,
	getDomainConfig,
	getPricing,
	getProduct,
} from 'Utils/stateUtils';

import { PAGE_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

import { ExperimentalVariantCard } from '../variantCard';

import { Loader } from './variantCard/components/loader';
import {
	Heading,
	LoaderWrapper,
	VariantSectionWrapper,
	VariantsWrapper,
} from './styles';

export const VariantSection = ({
	isRouteToRecommendationsPage,
}: {
	isRouteToRecommendationsPage?: boolean;
}) => {
	const { tgid } = useVariantCard();
	const { sortedVariantList } = useVariantOrdering({ tgid });
	const variantsRef = useRef<HTMLDivElement>(null);

	const router = useRouter();

	const { product, booking, pricing, domainConfig } = useSelector(state => ({
		product: getProduct(state, tgid),
		booking: getBooking(state, tgid),
		pricing: getPricing(state, tgid),
		domainConfig: getDomainConfig(state),
	}));

	const { listingPrice, livePricingSupported } = product;
	const { finalPrice, currencyCode } = listingPrice;
	const { tours } = pricing;
	const toursCount = tours?.length;

	const isLivePricingEnabled = checkIsLivePricingEnabled(
		PAGE_TYPE.BOOKING,
		livePricingSupported,
	);
	const mbName = domainConfig.name === 'Headout' ? null : domainConfig.name;

	const bookPageInstructions = useMemo(
		() => getBookPageInstructions(product),
		[product],
	);

	const hasBottomSheet = useMemo(
		() => !!booking.selectedTourId && !bookPageInstructions,
		[booking.selectedTourId, bookPageInstructions],
	);

	useEffect(() => {
		triggerSelectPageEvents({
			flowType: getAnalyticsFlowType(product),
			price: finalPrice,
			currencyCode,
			hasCurrencyParam: router.query?.currencyCode,
			toursCount,
			id: tgid,
			mbName,
			isLivePricingEnabled,
		});
	}, []);

	const { cardsLoading, isPriceFetchInProgress } = useVariantCard();

	const isLoading = cardsLoading || isPriceFetchInProgress;

	return (
		<VariantSectionWrapper id='variantSection' ref={variantsRef}>
			<Heading>{strings.VP_TITLE_SELECT_PREFERENCE}</Heading>
			<VariantsWrapper $hasBottomSheet={hasBottomSheet}>
				<Conditional if={!isLoading}>
					{sortedVariantList?.map((tour, index) => (
						<ExperimentalVariantCard
							key={`${tour.tourId}${tour.variantId}${index}`}
							tour={tour}
							cardIndex={index}
							isCrossSell={false}
							isRouteToRecommendationsPage={
								isRouteToRecommendationsPage
							}
						/>
					))}
				</Conditional>
				{(isLoading || !booking?.selectedDate) && (
					<LoaderWrapper>
						{sortedVariantList?.map((tour, index) => (
							<Loader
								key={`${tour.tourId}${tour.variantId}${index}`}
							/>
						))}
					</LoaderWrapper>
				)}
			</VariantsWrapper>
		</VariantSectionWrapper>
	);
};
