import React from 'react';
import styled from 'styled-components';
import PlatformUtils from 'Utils/platformUtils';
import ArrowButton from './arrowButton';
import colors from 'Static/typography/colors';
import useWindowSize from 'Hooks/useWindowSize';

const CardSliderWrapper = styled.div`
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
`;

const SliderWrapper = styled.div`
	position: relative;
`;

const SlidesWrapper = styled.div`
	overflow: hidden;
	/* Make room for shadows */
	padding: ${({ columnGap }) => columnGap}rem
		${({ columnGap }) => columnGap / 1.5}rem;
	margin: -${({ columnGap }) => columnGap}rem -${({ columnGap }) =>
			columnGap / 1.5}rem;

	@media (max-width: 768px) {
		padding: ${({ columnGap }) => columnGap / 2}rem 0;
		margin: -${({ columnGap }) => columnGap / 2}rem 0;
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
	}
`;

export const CardSlider = styled.div`
	display: grid;
	grid-auto-flow: column;
	grid-auto-columns: ${({ cardWidth }) => cardWidth}rem;
	grid-column-gap: ${({ columnGap }) => columnGap};
	transform: translateX(-${props => props.sliderPos}rem);
	transition: transform 0.2s ease-in-out !important;
	width: ${({ containerWidth }) => containerWidth + 10}rem;

	@media (max-width: 768px) {
		width: max-content;
	}
`;

// Local constants
const defaultContentAreaWidth = 76.3;

const ScrollableCardList = ({
	children,
	elementsToShow,
	columnGap,
	icon,
	flatArrows,
	containerWidth: providedContainerWidth = 'auto',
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
					window.getComputedStyle(document?.querySelector('html'))
						?.fontSize,
				) || 10;
			setContainerWidth(
				containerRef?.current?.clientWidth / baseFontSize,
			); // divided by baseFontSize to convert to rem.
		}
	}, [providedContainerWidth, containerRef, isDesktop, windowWidth]);

	const sliderContent = (
		<SlidesWrapper columnGap={parseFloat(columnGap)}>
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
				/>
				<ArrowButton
					onClick={onNext}
					icon={icon}
					disabled={hideNext}
					className='next-button'
					flatArrows={flatArrows}
				/>

				{sliderContent}
			</SliderWrapper>
		) : (
			sliderContent
		);

	return (
		<CardSliderWrapper
			ref={containerRef}
			containerWidth={containerWidthInRem}
		>
			{sliderContainer}
		</CardSliderWrapper>
	);
};

export default ScrollableCardList;
