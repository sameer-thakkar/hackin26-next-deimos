import { useEffect, useRef, useState } from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import useWindowSize from 'Hooks/useWindowSize';
import PlatformUtils from 'Utils/platformUtils';

import colors from 'Static/typography/colors';

import ArrowButton from './arrowButton';

export const CardSliderWrapper = styled.div<{
	isMobile: boolean;
	columnGap: number;
	isSelectPageExperimentalFlow?: boolean;
}>`
	.prev-button {
		${({ isSelectPageExperimentalFlow }) =>
			isSelectPageExperimentalFlow
				? `
			top: 50% !important;
			transform: translate(-50%, -50%) !important;
			left: 0 !important;
			position: absolute;

			height: '1.6875rem !important',
width: '1.6875rem !important',
		`
				: 'left: -3.75rem;'}
	}
	.next-button {
		${({ isSelectPageExperimentalFlow }) =>
			isSelectPageExperimentalFlow
				? `
			top: 50% !important;
			transform: translate(50%, -50%) !important;
			right: 0 !important;
			position: absolute;
		height: '1.6875rem !important',
width: '1.6875rem !important',
		`
				: 'right: -3.75rem;'}
	}

	.prev-button,
	.next-button {
		${({ isSelectPageExperimentalFlow }) =>
			isSelectPageExperimentalFlow
				? `
		z-index: 1000 !important;
		cursor: pointer;
		height: 2rem !important;
		width: 2rem !important;
		
		svg {
			background-color: ${colors.WHITE} !important;
			height: 100% !important;
			width: 100% !important;
			box-shadow: 0px 4px 12px 2px #1111111a,
					0px 1px 8px 0px #1111110d !important;
			border-radius: 50% !important;
		}
		`
				: 'top: 7.125rem;'}

		&.disabled {
			display: flex;
			pointer-events: none;
			display: none;

			svg {
				path {
					stroke: ${colors.GREY_DS.G5};
				}

				circle {
					fill: ${({ isSelectPageExperimentalFlow }) =>
						isSelectPageExperimentalFlow
							? colors.WHITE
							: colors.GREY_DS.G8};
				}
			}
		}
	}

	/* In mobile devices margin introduces a horizontal scroll and toggle margin top & bottom
	   Toggle margin in SlidesWrapper for the increased container size.
	*/
	@media (max-width: 768px) {
		${({ isMobile, columnGap }) =>
			isMobile && `margin: -${columnGap}rem 0; overflow-x: hidden;`}
	}
`;

const SliderWrapper = styled.div`
	position: relative;
`;

const SlidesWrapper = styled.div<{ columnGap: number; isMobile: boolean }>`
	overflow: hidden;
	/* Make room for shadows */
	padding: ${({ columnGap }) => columnGap}rem
		${({ columnGap }) => columnGap / 1.5}rem;
	margin: -${({ columnGap }) => columnGap}rem -${({ columnGap }) =>
			columnGap / 1.5}rem;

	@media (max-width: 768px) {
		padding: ${({ columnGap }) => columnGap}rem 0;
		margin: -${({ columnGap }) => columnGap}rem 0;
		overflow-y: unset;
		overflow-x: scroll;
		-ms-overflow-style: none;
		scrollbar-width: none;
		-webkit-overflow-scrolling: touch;
		::-webkit-scrollbar {
			width: 0;
			background: transparent;
		}
		::-webkit-scrollbar-thumb {
			background: transparent;
		}

		${({ isMobile }) => isMobile && 'margin-top: 0;	margin-bottom: 0;'}
	}
`;

export const CardSlider = styled.div<{
	columnGap: number;
	cardWidth?: number;
	containerWidth: number;
	sliderPos?: number;
}>`
	display: grid;
	grid-auto-flow: column;
	grid-auto-columns: ${({ cardWidth }) => cardWidth}rem;
	grid-column-gap: ${({ columnGap }) => columnGap};
	transform: translateX(-${props => (props as any).sliderPos}rem);
	transition: transform 0.2s ease-in-out !important;
	width: ${({ containerWidth }) => containerWidth + 10}rem;

	@media (max-width: 768px) {
		width: max-content;
	}
`;

// Local constants
const defaultContentAreaWidth = 49.5;

const ScrollableCardList = ({
	children,
	elementsToShow,
	columnGap,
	icon,
	flatArrows,
	containerWidth: providedContainerWidth = 'auto',
	onScroll,
	scrollToPos,
	setScrollPos,
	currentSlide,
	isSelectPageExperimentalFlow = false,
}: any) => {
	const isDesktop = PlatformUtils.isDesktop();
	const containerRef = useRef(null);
	const { width: windowWidth } = useWindowSize();
	const slidesCount = children?.length;
	const initialCardsToTheRight = slidesCount - elementsToShow;
	const [containerWidthInRem, setContainerWidth] = useState(
		defaultContentAreaWidth,
	);
	const [cardsToTheRight, setCardsToTheRight] = useState(
		initialCardsToTheRight > 0 ? initialCardsToTheRight : 0,
	);
	const cardWidth =
		(containerWidthInRem - (elementsToShow - 1) * parseFloat(columnGap)) /
		elementsToShow;
	const shouldRenderSlider = isDesktop && slidesCount > elementsToShow;
	if (currentSlide)
		currentSlide.current = slidesCount - cardsToTheRight - elementsToShow;

	useEffect(() => {
		if (
			isDesktop &&
			providedContainerWidth === 'auto' &&
			containerRef?.current !== null
		) {
			const baseFontSize =
				parseFloat(
					// @ts-expect-error TS(2345): Argument of type 'HTMLHtmlElement | null' is not a... Remove this comment to see the full error message
					window.getComputedStyle(document?.querySelector('html'))
						?.fontSize,
				) || 16;
			setContainerWidth(
				(containerRef?.current as any)?.clientWidth / baseFontSize,
			); // divided by baseFontSize to convert to rem.
		}
	}, [providedContainerWidth, containerRef, isDesktop, windowWidth]);

	useEffect(() => {
		if (scrollToPos !== null && shouldRenderSlider) {
			setCardsToTheRight(
				Math.max(initialCardsToTheRight - scrollToPos, 0),
			);
			setScrollPos(null);
		}
	}, [scrollToPos]);

	useEffect(() => {
		setCardsToTheRight(slidesCount - elementsToShow);
	}, [elementsToShow, slidesCount]);

	const sliderContent = (
		<SlidesWrapper
			id='slides-wrapper'
			columnGap={parseFloat(columnGap)}
			isMobile={!isDesktop}
		>
			<CardSlider
				containerWidth={containerWidthInRem}
				sliderPos={
					(slidesCount - elementsToShow - cardsToTheRight) *
					(cardWidth + parseFloat(columnGap))
				}
				cardWidth={cardWidth}
				columnGap={columnGap}
				className='slides-wrapper'
			>
				{children}
			</CardSlider>
		</SlidesWrapper>
	);
	const hidePrev = cardsToTheRight === slidesCount - elementsToShow;
	const hideNext = cardsToTheRight < 1;
	const onPrev = () => {
		setCardsToTheRight(cardsToTheRight + 1);
		onScroll({ direction: -1 });
	};
	const onNext = () => {
		setCardsToTheRight(cardsToTheRight - 1);
		onScroll({ direction: 1 });
	};

	const sliderContainer = shouldRenderSlider ? (
		<SliderWrapper>
			<ArrowButton
				onClick={onPrev}
				icon={icon}
				disabled={hidePrev}
				className='prev-button'
				flatArrows={flatArrows}
				aria={{
					label: 'Previous slide',
				}}
			/>
			<ArrowButton
				onClick={onNext}
				icon={icon}
				disabled={hideNext}
				className='next-button'
				flatArrows={flatArrows}
				aria={{
					label: 'Next slide',
				}}
			/>
			{sliderContent}
		</SliderWrapper>
	) : (
		sliderContent
	);

	return (
		<CardSliderWrapper
			ref={containerRef}
			isMobile={!isDesktop}
			columnGap={parseFloat(columnGap)}
			isSelectPageExperimentalFlow={isSelectPageExperimentalFlow}
		>
			{sliderContainer}
		</CardSliderWrapper>
	);
};

export default ScrollableCardList;
