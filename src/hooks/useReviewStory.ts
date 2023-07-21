import { useCallback, useEffect, useRef, useState } from 'react';

import type { TUseReviewStoryProps } from 'Components/common/reviewStory/interface';

const ANIMATION_DURATION_PER_IMAGE = 10;
const ANIMATION_STEP = 0.1;

export const useReviewStory = ({
	storyIndex,
	reviewMedias,
	storyRef,
	onEnd,
	reviewIndex,
	fullscreenProps,
}: TUseReviewStoryProps) => {
	const [currentStoryIndex, setCurrentStoryIndex] = useState<number>(
		storyIndex || 0,
	);
	const [showMoreBtn, setShowMoreBtn] = useState(false);
	const [readMore, setReadMore] = useState(true);
	const [isFullscreen, setIsFullscreen] = useState(false);

	const interval = useRef<NodeJS.Timer | null>(null);
	const time = useRef<number>(0);
	const touchTime = useRef<number>(Date.now());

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
					const updatedStoryIndex =
						(currentStoryIndex + 1) % reviewMedias.length;
					setCurrentStoryIndex(updatedStoryIndex);
					if (currentStoryIndex === reviewMedias.length - 1) {
						return onEnd?.();
					}
				}
				time.current = currentTime;
			}, 1000 * ANIMATION_STEP);

			if (indicator) {
				indicator.style.width = '100%';
				indicator.style.animationPlayState = 'running';
			}
			time.current = startTime;
		},
		[reviewIndex, currentStoryIndex],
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
		setReadMore(true);
	};

	useEffect(() => {
		if (fullscreenProps) {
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
				b.ontouchstart = () => {
					touchTime.current = Date.now();
					stopTimer(reviewIndex!, currentStoryIndex);
				};
				b.ontouchend = e => {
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

		if (review) {
			review.onmousedown = () =>
				stopTimer(reviewIndex!, currentStoryIndex);
			review.onmouseup = () =>
				startTimer(reviewIndex!, currentStoryIndex, true);

			review.ontouchstart = () =>
				stopTimer(reviewIndex!, currentStoryIndex);
			review.ontouchend = () =>
				startTimer(reviewIndex!, currentStoryIndex, true);
		}

		review?.addEventListener('contextmenu', e => e.preventDefault());

		if (typeof reviewIndex === 'number') {
			if (reviewIndex > 0) {
				// remove previous story's handlers
				const prev = document.querySelector<HTMLDivElement>(
					`.review-story[data-index='${reviewIndex - 1}']`,
				);
				prev?.removeEventListener('mousedown', () =>
					stopTimer(reviewIndex!, currentStoryIndex),
				);
				prev?.removeEventListener('mouseup', () =>
					startTimer(reviewIndex!, currentStoryIndex, true),
				);
				prev?.removeEventListener('touchstart', () =>
					stopTimer(reviewIndex!, currentStoryIndex),
				);
				prev?.removeEventListener('touchend', () =>
					startTimer(reviewIndex!, currentStoryIndex, true),
				);
			}
			if (reviewIndex < reviewMedias.length - 1) {
				// remove next story's handlers
				const next = document.querySelector<HTMLDivElement>(
					`.review-story[data-index='${reviewIndex + 1}']`,
				);
				next?.removeEventListener('mousedown', () =>
					stopTimer(reviewIndex!, currentStoryIndex),
				);
				next?.removeEventListener('mouseup', () =>
					startTimer(reviewIndex!, currentStoryIndex, true),
				);
				next?.removeEventListener('touchstart', () =>
					stopTimer(reviewIndex!, currentStoryIndex),
				);
				next?.removeEventListener('touchend', () =>
					startTimer(reviewIndex!, currentStoryIndex, true),
				);
			}
		}

		return () => {
			if (typeof reviewIndex !== 'number') return;
			review?.removeEventListener('mousedown', () =>
				stopTimer(reviewIndex!, currentStoryIndex),
			);
			review?.removeEventListener('mouseup', () =>
				startTimer(reviewIndex!, currentStoryIndex, true),
			);
			review?.removeEventListener('touchstart', () =>
				stopTimer(reviewIndex!, currentStoryIndex),
			);
			review?.removeEventListener('touchend', () =>
				startTimer(reviewIndex!, currentStoryIndex, true),
			);
		};
	}, [reviewIndex, startTimer]);

	useEffect(() => {
		reset();
	}, [reviewMedias]);

	const moveNext = () => {
		setCurrentStoryIndex((prevIndex: number) => {
			return (prevIndex + 1) % reviewMedias.length;
		});
		startTimer(reviewIndex!, currentStoryIndex);
	};

	const movePrev = () => {
		setCurrentStoryIndex((prevIndex: number) => {
			return (prevIndex + reviewMedias.length - 1) % reviewMedias.length;
		});
		startTimer(reviewIndex!, currentStoryIndex);
	};

	const toggleContent = () => {
		setReadMore(!readMore);
	};

	useEffect(() => {
		if (typeof reviewIndex === 'number')
			startTimer(reviewIndex, storyIndex);
	}, [reviewIndex, storyIndex, startTimer]);

	return {
		currentStoryIndex,
		readMore,
		moveNext,
		movePrev,
		toggleContent,
		showMoreBtn,
		setReadMore,
		setCurrentStoryIndex,
		isFullscreen,
	};
};
