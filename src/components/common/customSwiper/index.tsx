import { useEffect, useRef, useState } from 'react';

import { ArrowButton } from 'Components/desktop/carousel';

import { LeftArrowSvg, RightArrowSvg } from 'Assets/svg/productPage';

import useRtl from 'Hooks/useRtl';
import PlatformUtils from 'Utils/platformUtils';

import { TDirection, TIndexRange, TProps } from './interface';
import {
	Container,
	Paginator,
	PaginatorWrapper,
	Slide,
	SlidesWrapper,
} from './styles';

const LOAD_BUFFER_SIZE = 3;
const IS_MOBILE = !PlatformUtils.isDesktop();
const DATA_INDEX_ATTRIBUTE = 'data-index';
const getSlideIndex = (slideElement: Element): number => {
	return +(slideElement.getAttribute(DATA_INDEX_ATTRIBUTE) || 0);
};
const getInitialRenderIndexRange = (
	batching: boolean,
	totalCount: number,
	renderBatchSize: number,
	loop: boolean,
): TIndexRange => {
	if (!batching) {
		return { lower: 0, upper: 0 };
	}

	if (totalCount <= 5) {
		return {
			lower: totalCount,
			upper: totalCount - 1,
		};
	}

	if (!loop) {
		return {
			lower: renderBatchSize - 1, // sequential load from left to right
			upper: totalCount - 1,
		};
	}

	const leftSideCount = Math.max(1, Math.floor(renderBatchSize / 3));

	return {
		lower: renderBatchSize - leftSideCount - 1,
		upper: totalCount - leftSideCount,
	};
};
const getNextRenderIndexRange = (
	renderIndexRange: TIndexRange,
	currIndex: number,
	direction: TDirection,
	renderBatchSize: number,
	loop: boolean,
): TIndexRange => {
	const { lower, upper } = renderIndexRange;
	if (lower < upper) {
		if (direction === 'forward') {
			const shouldAddNextBatch =
				Math.abs(lower - currIndex) <= LOAD_BUFFER_SIZE;
			return {
				lower: shouldAddNextBatch ? lower + renderBatchSize : lower,
				upper,
			};
		}

		const shouldAddNextBatch =
			Math.abs(upper - currIndex) <= LOAD_BUFFER_SIZE;
		return {
			lower,
			upper:
				loop && shouldAddNextBatch
					? Math.max(0, upper - renderBatchSize)
					: upper,
		};
	}

	return renderIndexRange;
};
const getDirection = (oldIndex: number, newIndex: number): TDirection => {
	return (newIndex === oldIndex && newIndex === 0) ||
		(Math.abs(newIndex - oldIndex) <= 1 && newIndex > oldIndex)
		? 'forward'
		: 'backward';
};

/**
 * TODO
 * - partial element view of next slide
 * - multi slide carousal(Ex Explore World's Top Destinations in home page)
 *
 * Use cases
 * loop * autoPlay * rtl = 8 cases (2 states each)
 * For each of 8 cases check left/right arrow ui buttons and keyboard keys
 */
export const Swiper = ({
	rtl,
	loop = false,
	batching = false,
	renderBatchSize = 5,
	autoPlay = false,
	autoPlayTimeMs = 3000,
	onSlideChanged,
	nextPrevControls = false,
	children,
}: TProps) => {
	const slidesWrapperRef = useRef<HTMLDivElement>(null);
	const slideRefs = useRef<HTMLDivElement[]>([]);
	const observer = useRef<IntersectionObserver | null>(null);
	const [currIndex, setCurrIndex] = useState(0);
	const autoPlayTimerId = useRef<number | undefined>();
	const [renderExclusionRange, setRenderExclusionRange] =
		useState<TIndexRange>(
			getInitialRenderIndexRange(
				batching,
				children.length,
				renderBatchSize,
				loop,
			),
		);
	const [direction, setDirection] = useState<TDirection>('forward');
	const rtlEnabled = useRtl(rtl);

	const navigate = (direction: TDirection) => {
		const slidesWrapperEl = slidesWrapperRef?.current;
		if (!slidesWrapperEl) return;

		const firstSlide = slideRefs.current[0];
		const slideWidth = firstSlide.offsetWidth;
		const maxScrollLeft = slidesWrapperEl.scrollWidth - slideWidth;
		let scrollTo = null;

		if (direction === 'forward') {
			scrollTo = Math.abs(slidesWrapperEl.scrollLeft) + slideWidth;
			if (!loop && scrollTo > maxScrollLeft) {
				scrollTo = null;
			}
		} else if (direction === 'backward') {
			scrollTo = Math.abs(slidesWrapperEl.scrollLeft) - slideWidth;
			if (!loop && scrollTo < 0) {
				scrollTo = null;
			}
		}

		if (scrollTo !== null) {
			slidesWrapperEl.scrollLeft = scrollTo * (rtlEnabled ? -1 : 1);
		}
	};

	const startAutoPlay = () => {
		if (!autoPlay) return;

		stopAutoPlay();
		autoPlayTimerId.current = window.setInterval(
			() => navigate('forward'),
			autoPlayTimeMs,
		);
	};

	const stopAutoPlay = () => {
		window.clearInterval(autoPlayTimerId.current);
		autoPlayTimerId.current = undefined;
	};

	const moveForward = () => {
		stopAutoPlay();
		navigate('forward');
		startAutoPlay();
	};

	const moveBackward = () => {
		stopAutoPlay();
		navigate('backward');
		startAutoPlay();
	};

	const onArrowClicked = (isLeft: boolean) => {
		if (rtlEnabled) {
			(isLeft ? moveForward : moveBackward)();
		} else {
			(isLeft ? moveBackward : moveForward)();
		}
	};

	useEffect(() => {
		const slidesWrapperEl = slidesWrapperRef?.current;

		if (autoPlay && slidesWrapperEl) {
			startAutoPlay();

			const startEvent = IS_MOBILE ? 'touchstart' : 'mouseenter';
			const endEvent = IS_MOBILE ? 'touchend' : 'mouseout';
			slidesWrapperEl.addEventListener(startEvent, stopAutoPlay);
			slidesWrapperEl.addEventListener(endEvent, startAutoPlay);
		}

		const handler = (entries: IntersectionObserverEntry[]) => {
			entries.forEach(entry => {
				if (entry.intersectionRatio === 1) {
					const slideIndex = getSlideIndex(entry.target);
					if (!isNaN(slideIndex)) {
						setCurrIndex(oldCurrIndex => {
							setDirection(
								getDirection(oldCurrIndex, slideIndex),
							);
							return slideIndex;
						});

						if (onSlideChanged) {
							onSlideChanged(slideIndex);
						}
					}
				}
			});
		};

		const options = {
			root: slidesWrapperRef?.current,
			rootMargin: '0px',
			threshold: 1,
		};

		observer.current = new IntersectionObserver(handler, options);
		for (const node of slideRefs.current) {
			observer.current.observe(node);
		}

		return () => {
			observer.current?.disconnect();
			stopAutoPlay();
		};
	}, []);

	useEffect(() => {
		if (currIndex && batching) {
			setRenderExclusionRange(
				getNextRenderIndexRange(
					renderExclusionRange,
					currIndex,
					direction,
					renderBatchSize,
					loop,
				),
			);
		}

		const slidesWrapperEl = slidesWrapperRef?.current;
		if (!slidesWrapperEl) return;

		let {
			scrollWidth,
			scrollLeft,
			offsetWidth: width,
			children: childrenNodes,
		} = slidesWrapperEl;

		if (!loop || childrenNodes.length < 3) return;

		slidesWrapperEl.style.scrollBehavior = 'initial';
		const dir = rtlEnabled ? -1 : 1;
		scrollLeft = Math.abs(scrollLeft);
		if (scrollLeft <= width) {
			slidesWrapperEl.prepend(childrenNodes[childrenNodes.length - 1]);
			slidesWrapperEl.scrollLeft = (scrollLeft + width) * dir;
		} else if (scrollWidth - scrollLeft <= width) {
			slidesWrapperEl.append(childrenNodes[0]);
			slidesWrapperEl.scrollLeft = (scrollLeft - width) * dir;
		}
		slidesWrapperEl.style.scrollBehavior = 'smooth';
	}, [currIndex]);

	useEffect(() => {
		if (autoPlay) {
			startAutoPlay();
		} else {
			stopAutoPlay();
		}
	}, [autoPlay]);

	const showNextPrevBtn = (isLeft: boolean): boolean => {
		const edgeCheck = isLeft
			? currIndex > 0
			: currIndex < children.length - 1;
		const loopCheck = loop
			? children.length < 3
				? edgeCheck
				: true
			: edgeCheck;
		return (
			!IS_MOBILE && nextPrevControls && children.length > 1 && loopCheck
		);
	};

	if (!children.length) {
		return null;
	}

	return (
		<Container>
			<SlidesWrapper rtl={rtlEnabled} ref={slidesWrapperRef as any}>
				{children.map((child, i) => (
					<Slide
						key={i}
						ref={
							((node: HTMLDivElement) =>
								(slideRefs.current[i] = node)) as any
						}
						{...{ [DATA_INDEX_ATTRIBUTE]: i }}
					>
						{(!batching ||
							i <= renderExclusionRange.lower ||
							i >= renderExclusionRange.upper) &&
							child}
					</Slide>
				))}
			</SlidesWrapper>
			{children.length > 1 && (
				<PaginatorWrapper rtl={rtlEnabled}>
					{[...Array(children.length)].map((_, i) => (
						<Paginator
							key={i}
							isActive={i === currIndex}
							data-num={i}
						/>
					))}
				</PaginatorWrapper>
			)}
			{showNextPrevBtn(true) ? (
				<ArrowButton onClick={() => onArrowClicked(true)} left>
					<LeftArrowSvg />
				</ArrowButton>
			) : null}
			{showNextPrevBtn(false) ? (
				<ArrowButton onClick={() => onArrowClicked(false)} right>
					<RightArrowSvg />
				</ArrowButton>
			) : null}
		</Container>
	);
};
