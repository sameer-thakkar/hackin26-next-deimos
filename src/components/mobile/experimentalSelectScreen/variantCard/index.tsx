import type { FC } from 'react';
import { useCallback, useEffect, useState } from 'react';

import Button from '@headout/aer/src/atoms/Button';
import { strings } from '@headout/aqua';

import Conditional from 'Components/common/conditional';

import { useVariantCard } from 'Contexts/variantContext';
import { capitalizeOnlyFirstLetter } from 'Utils/stringUtils';

import { Inclusions } from '../inclusions';
import { InclusionSectionWrapper } from '../inclusions/styles';
import { Price } from '../variants/variantCard/components/selection/price';
import { TimePaxBottomSheet } from '../variants/variantCard/components/timePaxBottomsheet';
import {
	CardHeader,
	DashedSeparatorHorizontal,
	PricingAndCTASection,
	TitleSection,
	VariantCardWrapper,
} from '../variants/variantCard/styles';

import useVariantDetails from './useVariantDetails';

type ExperimentalVariantCardProps = {
	tour: any;
	cardIndex: number;
	isCrossSell?: boolean;
	isRouteToRecommendationsPage?: boolean;
	disableAutoScroll?: boolean;
	hideDiscountEntities?: boolean;
	onCardClicked?: (_variantId: number, _tourId: number) => void;
};

export const ExperimentalVariantCard: FC<ExperimentalVariantCardProps> = ({
	tour,
	cardIndex,
	isCrossSell = false,
	hideDiscountEntities = false,
	disableAutoScroll = false,
	isRouteToRecommendationsPage,
	onCardClicked,
}) => {
	const { bookingStage, tgid } = useVariantCard();
	const [isCardColor, toggleCardColor] = useState(false);

	const {
		onCardSelection,
		nextAvailableContainer,
		isSelected,
		currenciesMap,
		language,
		cardClicked,
		listingPrice,
		getSelectionDetails,
		cardRef,
		selectedTime,
		setMoreDetailsExpanded,
		variantId,
		tourId,
		isSingleTime,
	} = useVariantDetails({
		tour,
		index: cardIndex,
		isCrossSell,
		disableAutoScroll,
	});

	const isVariantUnavailable = tour?.closestAvailable || !listingPrice;

	useEffect(() => {
		let timeoutId: NodeJS.Timeout | undefined;

		if (isSelected) {
			timeoutId = setTimeout(() => {
				toggleCardColor(true);
			}, 50);
		} else {
			toggleCardColor(false);
		}

		return () => {
			if (timeoutId) {
				clearTimeout(timeoutId);
			}
		};
	}, [isSelected]);

	const onCardHeaderClicked = useCallback(() => {
		onCardSelection();

		if (onCardClicked) {
			onCardClicked(variantId, tourId);
		}
	}, [onCardClicked, onCardSelection, tourId, variantId]);

	const onCardWrapperClicked = useCallback(() => {
		if (!isCrossSell || isVariantUnavailable) return;
		onCardHeaderClicked();
	}, [isCrossSell, isVariantUnavailable, onCardHeaderClicked]);
	const isUnavailable = tour?.closestAvailable || !listingPrice;

	const ctaText = !isUnavailable
		? isSelected
			? strings.SELECTED
			: strings.CMN_SELECT?.toLowerCase()
		: strings.NOT_AVAILABLE;

	return (
		<>
			<Conditional if={bookingStage && isSelected && !isCrossSell}>
				<TimePaxBottomSheet
					tour={tour}
					tgid={tgid}
					isRouteToRecommendationsPage={isRouteToRecommendationsPage}
				/>
			</Conditional>

			<VariantCardWrapper
				ref={cardRef}
				$isSelected={isSelected && isCardColor}
				$isAvailable={!isVariantUnavailable}
				$isClicked={cardClicked}
				onClick={onCardWrapperClicked}
			>
				<CardHeader
					onClick={isCrossSell ? () => {} : onCardHeaderClicked}
				>
					<TitleSection $isUnavailable={isUnavailable}>
						<div className='title'>{tour?.tour?.variantName}</div>
					</TitleSection>

					<Conditional if={tour?.closestAvailable}>
						{nextAvailableContainer()}
					</Conditional>

					<PricingAndCTASection>
						<Price
							currenciesMap={currenciesMap}
							listingPrice={listingPrice}
							lang={language}
							isUnavailable={tour?.closestAvailable}
							hideDiscountEntities={hideDiscountEntities}
							isCrossSell={isCrossSell}
						/>
						<Conditional if={listingPrice && !isUnavailable}>
							<Button
								size='small'
								color='purps'
								className={isSelected ? 'selected' : ''}
								variant={
									!isUnavailable && isSelected
										? 'tertiary'
										: 'secondary'
								}
								disabled={isUnavailable}
								text={capitalizeOnlyFirstLetter(ctaText)}
								onClick={
									isUnavailable ? undefined : onCardSelection
								}
								aria-label='Select'
								aria-disabled={isUnavailable}
								aria-pressed={!isUnavailable && isSelected}
								width={'6.875rem'}
							/>
						</Conditional>
					</PricingAndCTASection>
				</CardHeader>

				<Conditional if={isSingleTime && selectedTime && isSelected}>
					<DashedSeparatorHorizontal />
				</Conditional>

				<Conditional if={isSelected && !isCrossSell}>
					{getSelectionDetails()}
				</Conditional>

				<InclusionSectionWrapper
					$showPurpsBackground={
						isSelected && isCardColor && isCrossSell
					}
				>
					<Inclusions
						defaultExpanded={cardIndex === 0}
						setMoreDetailsExpanded={setMoreDetailsExpanded}
						markdown={tour?.tour?.variantInfo}
						showFullContent={isCrossSell}
						isCrossSell={isCrossSell}
						variantName={tour?.tour?.variantName}
						variantId={variantId}
						actionButtonText={{
							expand: strings.NEW_SELECT_PAGE.VIEW_INCLUSIONS,
							collapse: strings.NEW_SELECT_PAGE.HIDE_INCLUSIONS,
						}}
					/>
				</InclusionSectionWrapper>
			</VariantCardWrapper>
		</>
	);
};
