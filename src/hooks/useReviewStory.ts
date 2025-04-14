import { useCallback, useEffect, useRef, useState } from 'react';

import type { TUseReviewStoryProps } from 'Components/common/reviewStory/interface';

export const ANIMATION_DURATION_PER_IMAGE = 10;
const ANIMATION_STEP = 0.1;

export const useReviewStory = ({
	storyIndex = 0,
	reviewMedias,
	storyRef,
	onEnd,
	reviewIndex = 0,
	fullscreenProps,
	hideCarousel,
	skipFullscreen = false,
}: TUseReviewStoryProps) => {
	const [currentStoryIndex, setCurrentStoryIndex] =
		useState<number>(storyIndex);
	const [currentReviewIndex, setCurrentReviewIndex] =
		useState<number>(reviewIndex);
	const [showMoreBtn, setShowMoreBtn] = useState(false);
	const [readMore, setReadMore] = useState(true);
	const [isFullscreen, setIsFullscreen] = useState(false);

	const interval = useRef<NodeJS.Timer | null>(null);
	const time = useRef<number>(0);
	const touchTime = useRef<number>(Date.now());
	const lastTouchY = useRef<number>(0);

	const getIndicator = (reviewIndex: number, storyIndex: number) => {
		const indicatorSelector = `.story-timer-container .story-timer-indicator[data-index='${storyIndex}']`;
		const indicator =
			storyRef?.current?.querySelector<HTMLDivElement>(
				indicatorSelector,
			) ??
			document.querySelector<HTMLDivElement>(
				`.review-story[data-index='${reviewIndex}'] ${indicatorSelector}`,
			);
		return indicator;
	};

	const startTimer = useCallback(
		(reviewIndex: number, storyIndex: number, completeLeftOver = false) => {
			const duration = completeLeftOver
				? ANIMATION_DURATION_PER_IMAGE - time.current
				: ANIMATION_DURATION_PER_IMAGE;

			const startTime = ANIMATION_DURATION_PER_IMAGE - duration;

			const indicator = getIndicator(reviewIndex, storyIndex);

			if (interval.current) {
				clearInterval(interval.current);
			}

			interval.current = setInterval(() => {
				const currentTime = time.current + ANIMATION_STEP;
				if (currentTime >= ANIMATION_DURATION_PER_IMAGE) {
					reset();
					if (currentStoryIndex === reviewMedias.length - 1) {
						return onEnd?.();
					}
					const updatedStoryIndex =
						(currentStoryIndex + 1) % reviewMedias.length;
					setCurrentStoryIndex(updatedStoryIndex);
				}
				time.current = currentTime;
			}, 1000 * ANIMATION_STEP);

			if (indicator) {
				indicator.style.width = '100%';
				indicator.style.animationPlayState = 'running';
			}
			time.current = startTime;
		},
		[currentReviewIndex, currentStoryIndex, reviewMedias],
	);

	const stopTimer = (reviewIndex: number, storyIndex: number) => {
		if (interval.current) {
			clearInterval(interval.current);
			interval.current = null;
		}
		const indicator = getIndicator(reviewIndex, storyIndex);
		if (indicator) indicator.style.animationPlayState = 'paused';
	};

	const reset = () => {
		time.current = 0;
		hideFullReviewContent();
	};

	useEffect(() => {
		if (fullscreenProps && !skipFullscreen) {
			const { containerRef } = fullscreenProps;
			if (document.fullscreenEnabled) {
				containerRef.current
					?.requestFullscreen({
						navigationUI: 'hide',
					})
					.then(() => {
						setIsFullscreen(true);
						containerRef.current?.addEventListener(
							'fullscreenchange',
							() => {
								if (!document.fullscreenElement) {
									onEnd?.(true);
									setIsFullscreen(false);
								}
							},
						);
					})
					.catch(() => {});
			}

			const buttons =
				containerRef.current?.querySelectorAll<HTMLDivElement>(
					'.button',
				);
			buttons?.forEach(b => {
				b.ontouchstart = ({ touches }) => {
					if (touches.item(0))
						lastTouchY.current = touches.item(0)!.clientY;
					touchTime.current = Date.now();
					stopTimer(reviewIndex!, currentStoryIndex);
				};
				b.ontouchend = e => {
					const { changedTouches } = e;
					if (
						changedTouches.item(0) &&
						changedTouches.item(0)!.clientY - lastTouchY.current >
							100
					)
						hideCarousel?.();
					const diff = Date.now() - touchTime.current;
					if (diff > 500) {
						// This is when the user is holding the review image
						e.preventDefault();
						e.stopPropagation();
					}
					startTimer(reviewIndex!, currentStoryIndex, true);
					touchTime.current = Date.now();
				};
				b.oncontextmenu = e => e.preventDefault();
			});
		}
		return () => {
			if (fullscreenProps) {
				const { containerRef } = fullscreenProps;
				if (document.fullscreenEnabled && isFullscreen) {
					if (document.activeElement === containerRef.current) {
						document.exitFullscreen();
						setIsFullscreen(false);
					}
					containerRef.current?.removeEventListener(
						'fullscreenchange',
						() => {
							if (!document.fullscreenElement) {
								onEnd?.(true);
								setIsFullscreen(false);
							}
						},
					);
				}
			}
			stopTimer(reviewIndex!, currentStoryIndex);
		};
	}, [startTimer]);

	const onHold = () => stopTimer(currentReviewIndex, currentStoryIndex);
	const onHoldLeave = () =>
		startTimer(currentReviewIndex, currentStoryIndex, true);

	useEffect(() => {
		const review =
			storyRef?.current ??
			document.querySelector<HTMLDivElement>(
				`.review-story[data-index='${reviewIndex}']`,
			);
		const reviewContent =
			review?.querySelector<HTMLDivElement>('.review-content');
		if (
			reviewContent &&
			reviewContent.scrollHeight > reviewContent.offsetHeight
		) {
			setShowMoreBtn(true);
		} else setShowMoreBtn(false);
	}, [currentReviewIndex]);

	useEffect(() => {
		reset();
	}, [reviewMedias]);

	const moveNext = () => {
		setCurrentStoryIndex((prevIndex: number) => {
			return (prevIndex + 1) % reviewMedias.length;
		});
	};

	const movePrev = () => {
		setCurrentStoryIndex((prevIndex: number) => {
			return (prevIndex + reviewMedias.length - 1) % reviewMedias.length;
		});
	};

	const hideFullReviewContent = () => {
		setReadMore(true);
		startTimer(currentReviewIndex, currentStoryIndex, true);
	};

	const showFullReviewContent = () => {
		setReadMore(false);
		stopTimer(currentReviewIndex, currentStoryIndex);
	};

	useEffect(() => {
		startTimer(currentReviewIndex, currentStoryIndex);
	}, [currentStoryIndex, currentReviewIndex, startTimer]);

	return {
		currentStoryIndex,
		currentReviewIndex,
		moveNext,
		movePrev,
		readMore,
		showFullReviewContent,
		hideFullReviewContent,
		showMoreBtn,
		setCurrentStoryIndex,
		setCurrentReviewIndex,
		isFullscreen,
		onHold,
		onHoldLeave,
	};
};
