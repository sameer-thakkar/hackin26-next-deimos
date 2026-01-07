import { useEffect, useRef } from 'react';

import { trackEvent } from 'Utils/analytics';

import type { TPaymentMethod } from 'Constants/constants';

interface UseAnimationLoaderTimerProps {
	ref: React.RefObject<HTMLElement>;
	paymentType: TPaymentMethod | undefined;
	skipAnimation?: boolean;
	amount: number | undefined;
	tgid?: string;
}

/**
 * Hook to track animation loader timer
 * Tracks the actual visible time of the animation on screen using IntersectionObserver
 * Calculates the duration from when animation becomes visible until it becomes invisible or unmounts
 * and sends an analytics event with Load Time and Payment Type
 *
 * The event is sent when:
 * 1. The component unmounts
 * 2. The animation becomes invisible (exits viewport)
 */
export const useAnimationLoaderTimer = ({
	ref,
	paymentType,
	skipAnimation = false,
	amount,
	tgid,
}: UseAnimationLoaderTimerProps) => {
	const visibilityStartTimeRef = useRef<number | null>(null);
	const totalVisibleTimeRef = useRef<number>(0);
	const isIntersectingRef = useRef<boolean>(false);
	const hasTrackedRef = useRef<boolean>(false);

	/**
	 * Helper function to track the animation loader timer event
	 * Only tracks once per animation cycle
	 */
	const trackAnimationLoaderEvent = () => {
		if (!hasTrackedRef.current && totalVisibleTimeRef.current > 0) {
			hasTrackedRef.current = true;
			trackEvent({
				eventName: 'Animation Loader Timer',
				'Load Time': Math.round(totalVisibleTimeRef.current),
				'Payment Type': paymentType || 'Unknown',
				Amount: amount,
				'Tour Group ID': tgid || 'Unknown',
			});
		}
	};

	useEffect(() => {
		// Don't track if animation is skipped
		if (skipAnimation) {
			return;
		}

		// Don't create observer if element doesn't exist or browser doesn't support it
		if (
			!ref?.current ||
			typeof window === 'undefined' ||
			!('IntersectionObserver' in window)
		) {
			return;
		}

		const observer = new IntersectionObserver(
			([entry]) => {
				const wasIntersecting = isIntersectingRef.current;
				const nowIntersecting = entry.isIntersecting;

				isIntersectingRef.current = nowIntersecting;

				// Animation entered viewport - start tracking
				if (nowIntersecting && !wasIntersecting) {
					visibilityStartTimeRef.current = performance.now();
				}

				// Animation left viewport - calculate and send event
				if (
					!nowIntersecting &&
					wasIntersecting &&
					visibilityStartTimeRef.current !== null
				) {
					const visibleDuration =
						performance.now() - visibilityStartTimeRef.current;
					totalVisibleTimeRef.current += visibleDuration;

					// Send event when animation becomes invisible
					trackAnimationLoaderEvent();

					visibilityStartTimeRef.current = null;
				}
			},
			{
				threshold: 0.1, // Consider visible when at least 10% is in viewport
			},
		);

		observer.observe(ref.current);

		return () => {
			observer?.disconnect();

			// On unmount, finalize timing if still visible
			if (visibilityStartTimeRef.current !== null) {
				const visibleDuration =
					performance.now() - visibilityStartTimeRef.current;
				totalVisibleTimeRef.current += visibleDuration;
			}

			// Send event on unmount if not already sent
			trackAnimationLoaderEvent();
		};
	}, [ref, paymentType, skipAnimation, amount, tgid]);
};
