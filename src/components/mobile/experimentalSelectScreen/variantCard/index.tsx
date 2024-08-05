import { FC, useEffect, useState } from 'react';

import Button from '@headout/aer/src/atoms/Button';
import { strings } from '@headout/aqua';

import Conditional from 'Components/common/conditional';

import { useVariantCard } from 'Contexts/variantContext';
import { capitalizeFirstLetter } from 'Utils/stringUtils';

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
};

export const ExperimentalVariantCard: FC<ExperimentalVariantCardProps> = ({
	tour,
	cardIndex,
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
		isSingleTime,
	} = useVariantDetails({ tour, index: cardIndex });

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

	const isUnavailable = tour?.closestAvailable || !listingPrice;

	const ctaText = !isUnavailable
		? isSelected
			? strings.SELECTED
			: strings.CMN_SELECT?.toLowerCase()
		: strings.NOT_AVAILABLE;

	return (
		<>
			<Conditional if={bookingStage && isSelected}>
				<TimePaxBottomSheet tour={tour} tgid={tgid} />
			</Conditional>

			<VariantCardWrapper
				ref={cardRef}
				$isSelected={isSelected && isCardColor}
				$isAvailable={!(tour?.closestAvailable || !listingPrice)}
				$isClicked={cardClicked}
			>
				<CardHeader onClick={onCardSelection}>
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
								text={capitalizeFirstLetter(ctaText)}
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

				<Conditional if={isSelected}>
					{getSelectionDetails()}
				</Conditional>

				<InclusionSectionWrapper>
					<Inclusions
						defaultExpanded={cardIndex === 0}
						setMoreDetailsExpanded={setMoreDetailsExpanded}
						markdown={tour?.tour?.variantInfo}
						actionButtonText={{
							expand: strings.NEW_SELECT_PAGE.VIEW_INCLUSIONS,
							collapse: strings.NEW_SELECT_PAGE.HIDE_INCLUSIONS,
						}}
					></Inclusions>
				</InclusionSectionWrapper>
			</VariantCardWrapper>
		</>
	);
};
