import React, { FC, useEffect, useState } from 'react';

import Conditional from 'Components/common/conditional';

import { useVariantCard } from 'Contexts/variantContext';

import { Inclusions } from '../inclusions';
import { InclusionSectionWrapper } from '../inclusions/styles';
import { Price } from '../variants/variantCard/components/selection/price';
import { Title } from '../variants/variantCard/components/selection/title';
import { TimePaxBottomSheet } from '../variants/variantCard/components/timePaxBottomsheet';
import { CardHeader, VariantCardWrapper } from '../variants/variantCard/styles';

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
		setMoreDetailsExpanded,
	} = useVariantDetails({ tour, index: cardIndex });

	useEffect(() => {
		let timeoutId: NodeJS.Timeout | undefined;

		if (isSelected) {
			timeoutId = setTimeout(() => {
				toggleCardColor(true);
			}, 150);
		} else {
			toggleCardColor(false);
		}

		return () => {
			if (timeoutId) {
				clearTimeout(timeoutId);
			}
		};
	}, [isSelected]);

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
				<CardHeader
					onClick={onCardSelection}
					$isSelected={isSelected && isCardColor}
				>
					<Title
						isUnavailable={tour?.closestAvailable || !listingPrice}
						isSelected={isSelected && isCardColor}
					>
						{tour?.tour?.variantName}
					</Title>
					<Conditional if={tour?.closestAvailable}>
						{nextAvailableContainer()}
					</Conditional>
					<Price
						currenciesMap={currenciesMap}
						listingPrice={listingPrice}
						lang={language}
						isUnavailable={tour?.closestAvailable}
					/>
				</CardHeader>

				<Conditional if={isSelected}>
					{getSelectionDetails()}
				</Conditional>

				<InclusionSectionWrapper>
					<Inclusions
						setMoreDetailsExpanded={setMoreDetailsExpanded}
						markdown={tour?.tour?.variantInfo}
					></Inclusions>
				</InclusionSectionWrapper>
			</VariantCardWrapper>
		</>
	);
};
