import React, { useEffect } from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import { ComboVariantCard } from 'Components/common/comboVariantCard';

import PlatformUtils from 'Utils/platformUtils';

import ArrowButtonList from './arrowButtonList';

const VariantCardSliderWrapper = styled.div<{
	$hideLeftGradient?: boolean;
	$hideRightGradient?: boolean;
	$isDesktop?: boolean;
}>`
	${({ $isDesktop }) => !$isDesktop && 'margin: -8px -16px;'}
	${({ $isDesktop }) => !$isDesktop && 'padding: 8px 16px;'}
	.arrow-button-wrapper {
		top: initial;
		bottom: 50%;
		transform: translateY(50%);
	}

	@media (max-width: 768px) {
		overflow-x: auto;
		-webkit-overflow-scrolling: touch;
		scrollbar-width: none;
		&::-webkit-scrollbar {
			display: none;
		}
	}

	position: relative;

	.prev-button-wrapper {
		left: -1.125rem;
	}

	.next-button-wrapper {
		right: -1.125rem;
	}

	.arrow-button-list {
		box-sizing: content-box;
		transform: translateX(0);
		width: 100%;
		overflow-x: clip;
		overflow-y: visible;
		padding: 0 0.25rem;

		> div {
			margin-bottom: 0;
		}
	}
`;

const VariantCardSlider = styled.div<{ $sliderPos: number }>`
	display: grid;
	grid-auto-flow: column;
	grid-template-columns: max-content;
	grid-column-gap: 1.5rem;
	margin-bottom: 1.5rem;
	transform: translateX(-${({ $sliderPos }) => $sliderPos}rem);
	transition: transform 0.2s ease-in-out !important;

	@media (max-width: 768px) {
		width: max-content;
	}
`;

// Local constants
const elementsToShow = 3;
const variantCardMargin = 1.5;
const singleLayoutAreaWidth = 49.5;
const multiLayoutAreaWidth = 49.5;

type Props = {
	variants: any;
	selectVariant: (...args: any[]) => any;
	selectedVariantId?: string;
	isMultiLayout?: boolean;
	onReady?: () => void;
};

const ComboVariantCardList = ({
	variants,
	selectVariant,
	selectedVariantId,
	isMultiLayout,
	onReady,
}: Props) => {
	useEffect(() => {
		onReady?.();
	}, [onReady]);

	const areaWidth = isMultiLayout
		? multiLayoutAreaWidth
		: singleLayoutAreaWidth;

	const desktopVariantCardWidth =
		(areaWidth - (elementsToShow - 1) * variantCardMargin) / elementsToShow;

	const availableVariants = variants.filter(
		(variant: any) => !!variant?.listingPrice,
	);
	const [cardsToTheRight, setCardsToTheRight] = React.useState(
		availableVariants.length - elementsToShow,
	);
	const variantCards = availableVariants
		.sort(
			(a: any, b: any) =>
				a.listingPrice.finalPrice - b.listingPrice.finalPrice,
		)
		.map((variant: any, index: number) => {
			const { id, name, listingPrice, variantInfo } = variant;

			if (!listingPrice) return null;

			return (
				<ComboVariantCard
					variantId={id}
					key={id}
					handleClick={id => selectVariant(id)}
					name={name}
					desc={variantInfo}
					desktopCardWidth={desktopVariantCardWidth}
					cardMargin={variantCardMargin}
					selected={id === selectedVariantId}
					listingPrice={listingPrice}
					index={index}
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
			$isDesktop={PlatformUtils.isDesktop()}
			$hideLeftGradient={
				cardsToTheRight === availableVariants.length - elementsToShow
			}
			$hideRightGradient={cardsToTheRight < 1}
		>
			{sliderContainer}
		</VariantCardSliderWrapper>
	);
};

export default ComboVariantCardList;
