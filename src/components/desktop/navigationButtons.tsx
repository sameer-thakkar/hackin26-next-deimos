import React from 'react';
import styled from 'styled-components';

import { LeftArrowSvg, RightArrowSvg } from 'Assets/svg/productPage';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';

const NavigationArrowsContainer = styled.div`
	margin-left: 1.6rem;
	display: flex;
`;

const ArrowButtonContainer = styled.button`
	cusror: pointer;
	width: 3.2rem;
	height: 3.2rem;
	display: flex;
	justify-content: center;
	align-items: center;
	border: 1px solid ${colors.GREY_DS.G6};
	border-radius: 50%;

	svg {
		width: 1.6rem;
		height: 1.6rem;

		path {
			stroke: ${colors.GREY_DS.G3};
		}
	}

	&:first-child {
		margin-right: 0.8rem;

		svg {
			margin-right: 0.1rem;
		}
	}

	&:last-child {
		svg {
			margin-left: 0.1rem;
		}
	}

	&:hover {
		border-color: ${colors.GREY_DS.G5};
	}

	&:disabled {
		svg > path {
			stroke: ${colors.GREY_DS.G6};
		}
	}
`;

type Props = {
	showLeftArrow: boolean;
	showRightArrow: boolean;
	prevSlide?: () => void;
	nextSlide?: () => void;
};

const NavigationButtons = ({
	showLeftArrow,
	showRightArrow,
	prevSlide,
	nextSlide,
}: Props) => {
	return (
		<NavigationArrowsContainer>
			<ArrowButtonContainer
				disabled={!showLeftArrow}
				onClick={prevSlide}
				aria-label={strings.PREVIOUS}
				aria-disabled={!showLeftArrow}
			>
				<LeftArrowSvg />
			</ArrowButtonContainer>
			<ArrowButtonContainer
				disabled={!showRightArrow}
				onClick={nextSlide}
				aria-label={strings.NEXT}
				aria-disabled={!showRightArrow}
			>
				<RightArrowSvg />
			</ArrowButtonContainer>
		</NavigationArrowsContainer>
	);
};

export default NavigationButtons;
