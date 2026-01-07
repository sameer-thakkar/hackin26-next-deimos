import type { ReactElement } from 'react';
import React, {
	Children,
	cloneElement,
	useEffect,
	useRef,
	useState,
} from 'react';
import dynamic from 'next/dynamic';

import Conditional from 'Components/common/conditional';
import type { CarouselRefActions } from 'Components/common/lateralCarousel';
import LH2 from 'Components/common/localizedTags/localizedHeading2';
import RenderOneOf from 'Components/common/renderOneOf';

import { useSwiperArrows } from 'Hooks/useSwiperArrows';
import { debounce } from 'Utils/gen';
import PlatformUtils from 'Utils/platformUtils';
import { smoothScrollToWithLinearEasing } from 'Utils/scrollUtils';

import type { TSliderCardProps } from '../expandableCard/interface';

import {
	PopularCollectionsMobileCarousel,
	StyledExpandableCardCarousel,
} from './styles';

const NavigationButtons = dynamic(
	() =>
		import(
			/* webpackChunkName: "NavigationButtons" */ 'Components/desktop/navigationButtons'
		),
);
const LateralCarousel = dynamic(
	() =>
		import(
			/* webpackChunkName: "LateralCarousel" */ 'Components/common/lateralCarousel'
		),
);

const MIN_CAROUSEL_LENGTH = 3;
const CAROUSEL_MIN_SLIDES_DESK = 3;

type TExpandableCarousel = {
	heading?: string;
	trackCarouselMovement?: (dir: 'Left' | 'Right') => void;
	carouselGap?: number;
	children: ReactElement<TSliderCardProps>[];
};

const ExpandableCarousel = ({
	children,
	heading,
	trackCarouselMovement,
	carouselGap,
}: TExpandableCarousel) => {
	const isDesktop = PlatformUtils.isDesktop();
	const carouselRef = useRef<CarouselRefActions>(null);
	const carouselWrapperRef = useRef<HTMLDivElement>(null);
	const arrowButtonListRef = useRef<HTMLElement | null>(null);
	const [expandedCardIndex, setExpandedCardIndex] = useState<number | null>(
		null,
	);
	const [visibleIndices, setVisibleIndices] = useState<Set<number>>(
		new Set([]),
	);
	const [initialCarouselScroll, setInitialCarouselScroll] = useState(0);
	const { showLeftArrow, showRightArrow, onSlideChanged } = useSwiperArrows();

	useEffect(() => {
		if (carouselWrapperRef?.current) {
			arrowButtonListRef.current =
				carouselWrapperRef.current?.querySelector('.arrow-button-list');
		}
	}, [carouselWrapperRef]);

	const carouselSettings = {
		elementsToSlide: 3,
		elementsToShow: 3,
		hidePrevNextArrows: true,
		onSlideChanged,
	};

	const handleMouseEnter = (index: number) => {
		requestAnimationFrame(() => {
			setExpandedCardIndex(index);
		});
	};

	const handleMouseLeave = () => {
		requestAnimationFrame(() => {
			const carouselRef =
				arrowButtonListRef?.current ||
				carouselWrapperRef.current?.querySelector('.arrow-button-list');

			smoothScrollToWithLinearEasing(
				carouselRef!,
				initialCarouselScroll,
				230,
			);

			setTimeout(() => {
				setExpandedCardIndex(null);
			}, 230);
		});
	};
	const debouncedHandleMouseLeave = debounce(handleMouseLeave, 100); //wrapper div mouse leave

	const handleNextArrowClick = () => {
		carouselRef.current?.nextSlide();
		trackCarouselMovement?.('Right');
	};

	const handlePrevArrowClick = () => {
		carouselRef.current?.prevSlide();
		trackCarouselMovement?.('Left');
	};
	const childrenCount = Children.count(children);
	const isLateralCarousel = isDesktop && childrenCount >= MIN_CAROUSEL_LENGTH;
	const isTwoCardCarousel = isDesktop && childrenCount < MIN_CAROUSEL_LENGTH;

	const addPropsToChildren = (child: ReactElement, index: number) => {
		const rank = index + 1;
		return cloneElement(child, {
			useAdaptiveExpand: isDesktop,
			isLateralCarousel,
			onMouseEnter: handleMouseEnter,
			carouselGap,
			setInitialCarouselScroll: setInitialCarouselScroll,
			visibleIndices: visibleIndices,
			setVisibleIndices: setVisibleIndices,
			isExpanded: expandedCardIndex === index, //expandedCardId
			isTwoCardVariant: isTwoCardCarousel,
			expandedCardId: expandedCardIndex,
			skipWidthTransition:
				Math.max(...Array.from(visibleIndices ?? [])) === rank && //highest rank card among the visible ones
				rank <= CAROUSEL_MIN_SLIDES_DESK && // if less than 3 cards dont skip animation
				!(childrenCount <= MIN_CAROUSEL_LENGTH),

			...child.props,
		});
	};

	return (
		<StyledExpandableCardCarousel>
			<div className='heading-wrapper core-section-header-container'>
				<Conditional if={heading}>
					<LH2 className='heading-text'>{heading}</LH2>
				</Conditional>
				<Conditional
					if={childrenCount > MIN_CAROUSEL_LENGTH && isDesktop}
				>
					<NavigationButtons
						showLeftArrow={showLeftArrow}
						showRightArrow={showRightArrow}
						prevSlide={handlePrevArrowClick}
						nextSlide={handleNextArrowClick}
					/>
				</Conditional>
			</div>
			<RenderOneOf
				positionalConditions={[
					isLateralCarousel,
					isTwoCardCarousel,
					!isDesktop,
				]}
				noDefault={true}
			>
				<div
					ref={carouselWrapperRef}
					onMouseLeave={debouncedHandleMouseLeave}
				>
					<LateralCarousel
						carouselRef={carouselRef}
						className='expandable-carousel-wrapper'
						innerWrapperClassName='expandable-carousel'
						{...carouselSettings}
					>
						{Children.map(children, addPropsToChildren)}
					</LateralCarousel>
				</div>
				<div
					className='top-collections-no-carousel-wrapper'
					onMouseLeave={() => setExpandedCardIndex(null)}
				>
					{Children.map(children, addPropsToChildren)}
				</div>
				<PopularCollectionsMobileCarousel>
					{Children.map(children, addPropsToChildren)}
				</PopularCollectionsMobileCarousel>
			</RenderOneOf>
		</StyledExpandableCardCarousel>
	);
};

export default ExpandableCarousel;
