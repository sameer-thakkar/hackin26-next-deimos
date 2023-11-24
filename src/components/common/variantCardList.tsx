import React from 'react';
import styled, { css } from 'styled-components';

import VariantCard from 'Components/common/variantCard';

import PlatformUtils from 'Utils/platformUtils';

import ArrowButtonList from './arrowButtonList';

const VariantCardSliderWrapper = styled.div<{
	$isRedesigned?: boolean;
	$hideLeftGradient?: boolean;
	$hideRightGradient?: boolean;
}>`
	.arrow-button-wrapper {
		top: initial;
		bottom: 50%;
		transform: translateY(50%);
	}

	.prev-button-wrapper {
		left: -6rem;
	}

	.next-button-wrapper {
		right: -6rem;
	}

	.arrow-button-list {
		transform: translateX(0);
	}

	@media (max-width: 768px) {
		overflow-y: scroll;
	}

	${({ $isRedesigned }) =>
		$isRedesigned &&
		`
		position: relative;

		.prev-button-wrapper {
			left: -1.8rem;
		}

		.next-button-wrapper {
			right: -1.8rem;
		}

		.arrow-button-list {
			width: 100%;
			> div {
				margin-bottom: 0;
			}
		}
	`}
`;

const VariantCardSlider = styled.div<{ $sliderPos: number }>`
	display: grid;
	grid-auto-flow: column;
	grid-template-columns: max-content;
	grid-column-gap: 1.6rem;
	margin-bottom: 2.4rem;
	transform: translateX(-${({ $sliderPos }) => $sliderPos}rem);
	transition: transform 0.2s ease-in-out !important;

	@media (max-width: 768px) {
		width: max-content;
		overflow-y: scroll;
	}
`;

// Local constants
const elementsToShow = 3;
const variantCardMargin = 1.6;
const singleLayoutAreaWidth = 89.3;
const multiLayoutAreaWidth = 79.1;

type Props = {
	variants: any;
	selectVariant: (...args: any[]) => any;
	selectedVariantId?: string;
	isRedesigned?: boolean;
	isMultiLayout?: boolean;
};

const VariantCardList = ({
	variants,
	selectVariant,
	selectedVariantId,
	isRedesigned,
	isMultiLayout,
}: Props) => {
	const redesignedAreaWidth =
		isRedesigned && isMultiLayout
			? multiLayoutAreaWidth
			: singleLayoutAreaWidth;

	const desktopVariantCardWidth =
		(redesignedAreaWidth - (elementsToShow - 1) * variantCardMargin) /
		elementsToShow;

	const availableVariants = variants.filter(
		(variant: any) => !!variant?.listingPrice,
	);
	const [cardsToTheRight, setCardsToTheRight] = React.useState(
		availableVariants.length - elementsToShow,
	);
	const variantCards = availableVariants.map((variant: any) => {
		const { id, name, listingPrice, variantInfo } = variant;
		if (!listingPrice) return null;
		return (
			<VariantCard
				variantId={id}
				key={id}
				handleClick={id => selectVariant(id)}
				name={name}
				desc={variantInfo}
				desktopCardWidth={desktopVariantCardWidth}
				cardMargin={variantCardMargin}
				selected={id === selectedVariantId}
				listingPrice={listingPrice}
			/>
		);
	});
	const sliderContent = (
		<VariantCardSlider
			$sliderPos={
				(availableVariants.length - elementsToShow - cardsToTheRight) *
				(desktopVariantCardWidth + variantCardMargin)
			}
		>
			{variantCards}
		</VariantCardSlider>
	);
	const sliderContainer = PlatformUtils.isDesktop() ? (
		<ArrowButtonList
			hidePrev={
				cardsToTheRight === availableVariants.length - elementsToShow
			}
			hideNext={cardsToTheRight < 1}
			onPrev={() => {
				setCardsToTheRight(cardsToTheRight + 1);
			}}
			onNext={() => {
				setCardsToTheRight(cardsToTheRight - 1);
			}}
		>
			{sliderContent}
		</ArrowButtonList>
	) : (
		sliderContent
	);

	return (
		<VariantCardSliderWrapper
			$isRedesigned={isRedesigned}
			$hideLeftGradient={
				cardsToTheRight === availableVariants.length - elementsToShow
			}
			$hideRightGradient={cardsToTheRight < 1}
		>
			{sliderContainer}
		</VariantCardSliderWrapper>
	);
};

export default VariantCardList;
