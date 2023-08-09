import React from 'react';
import styled from 'styled-components';

import useWindowSize from 'Hooks/useWindowSize';
import PlatformUtils from 'Utils/platformUtils';

import colors from 'Static/typography/colors';

import ArrowButton from './arrowButton';

const CardSliderWrapper = styled.div<{ isMobile: boolean; columnGap: number }>`
	.prev-button {
		left: -5.2rem;
	}
	.next-button {
		right: -5.2rem;
	}

	.prev-button,
	.next-button {
		top: 7rem;

		&.disabled {
			display: flex;
			pointer-events: none;

			svg {
				path {
					stroke: ${colors.GREY_DS.G6};
				}

				circle {
					fill: ${colors.GREY_DS.G8};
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
const defaultContentAreaWidth = 76.3;

const ScrollableCardList = ({
	// @ts-expect-error TS(7031): Binding element 'children' implicitly has an 'any'... Remove this comment to see the full error message
	children,
	// @ts-expect-error TS(7031): Binding element 'elementsToShow' implicitly has an... Remove this comment to see the full error message
	elementsToShow,
	// @ts-expect-error TS(7031): Binding element 'columnGap' implicitly has an 'any... Remove this comment to see the full error message
	columnGap,
	// @ts-expect-error TS(7031): Binding element 'icon' implicitly has an 'any' typ... Remove this comment to see the full error message
	icon,
	// @ts-expect-error TS(7031): Binding element 'flatArrows' implicitly has an 'an... Remove this comment to see the full error message
	flatArrows,
	containerWidth: providedContainerWidth = 'auto',
	// @ts-expect-error TS(7031): Binding element 'onScroll' implicitly has an 'any'... Remove this comment to see the full error message
	onScroll,
}) => {
	const isDesktop = PlatformUtils.isDesktop();
	const containerRef = React.useRef(null);
	const { width: windowWidth } = useWindowSize();
	const slidesCount = children?.length;
	const [containerWidthInRem, setContainerWidth] = React.useState(
		defaultContentAreaWidth,
	);
	const [cardsToTheRight, setCardsToTheRight] = React.useState(
		slidesCount - elementsToShow,
	);

	const cardWidth =
		(containerWidthInRem - (elementsToShow - 1) * parseFloat(columnGap)) /
		elementsToShow;

	React.useEffect(() => {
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
				) || 10;
			setContainerWidth(
				(containerRef?.current as any)?.clientWidth / baseFontSize,
			); // divided by baseFontSize to convert to rem.
		}
	}, [providedContainerWidth, containerRef, isDesktop, windowWidth]);

	const sliderContent = (
		<SlidesWrapper columnGap={parseFloat(columnGap)} isMobile={!isDesktop}>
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

	const sliderContainer =
		isDesktop && slidesCount > elementsToShow ? (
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
		>
			{sliderContainer}
		</CardSliderWrapper>
	);
};

export default ScrollableCardList;
