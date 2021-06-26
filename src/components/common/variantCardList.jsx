import React from 'react';
import styled from 'styled-components';
import PropTypes from 'prop-types';
import ArrowButtonList from './arrowButtonList';
import VariantCard from 'Components/common/variantCard';
import PlatformUtils from 'Utils/platformUtils';

const VariantCardSliderWrapper = styled.div`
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
`;

const VariantCardSlider = styled.div`
	display: grid;
	grid-auto-flow: column;
	grid-template-columns: max-content;
	grid-column-gap: 1.6rem;
	margin-bottom: 2.4rem;
	transform: translateX(-${props => props.sliderPos}rem);
	transition: transform 0.2s ease-in-out !important;

	@media (max-width: 768px) {
		width: max-content;
		overflow-y: scroll;
	}
`;

// Local constants
const elementsToShow = 3;
const variantCardMargin = 1.6;
const desktopContentAreaWidth = 89.3;

const VariantCardList = ({ variants, selectVariant, selectedVariantId }) => {
	const desktopVariantCardWidth =
		(desktopContentAreaWidth - (elementsToShow - 1) * variantCardMargin) /
		elementsToShow;
	const availableVariants = variants.filter(
		variant => !!variant?.get('listingPrice'),
	);
	const [cardsToTheRight, setCardsToTheRight] = React.useState(
		availableVariants.size - elementsToShow,
	);
	const variantCards = availableVariants.map(variant => {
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
			sliderPos={
				(availableVariants.size - elementsToShow - cardsToTheRight) *
				(desktopVariantCardWidth + variantCardMargin)
			}
		>
			{variantCards}
		</VariantCardSlider>
	);
	const sliderContainer = PlatformUtils.isDesktop() ? (
		<ArrowButtonList
			hidePrev={
				cardsToTheRight === availableVariants.size - elementsToShow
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
		<VariantCardSliderWrapper>{sliderContainer}</VariantCardSliderWrapper>
	);
};

VariantCardList.propTypes = {
	variants: PropTypes.object.isRequired,
	selectVariant: PropTypes.func.isRequired,
};

export default VariantCardList;
