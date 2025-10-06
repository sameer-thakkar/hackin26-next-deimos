import { useEffect, useRef } from 'react';

interface UseVisibilityTrackingProps {
	ref: React.RefObject<HTMLElement>;
	isVisible: boolean;
}

/**
 * Hook to track how long an element is visible on screen
 * Uses IntersectionObserver to detect when element enters/exits viewport
 * Tracks cumulative visible time across multiple visibility periods
 */
export const useVisibilityTracking = ({
	ref,
	isVisible,
}: UseVisibilityTrackingProps) => {
	const visibilityStartTimeRef = useRef<number | null>(null);
	const totalVisibleTimeRef = useRef<number>(0);
	const isIntersectingRef = useRef<boolean>(false);
	const isVisibleRef = useRef<boolean>(isVisible);

	// Keep isVisibleRef in sync with isVisible prop
	useEffect(() => {
		isVisibleRef.current = isVisible;
	}, [isVisible]);

	// Track intersection with viewport
	useEffect(() => {
		// Don't create observer if element doesn't exist or browser doesn't support it
		if (
			!ref?.current ||
			typeof window === 'undefined' ||
			!('IntersectionObserver' in window)
		)
			return;

		// Don't create observer if never visible
		if (!isVisibleRef.current) return;

		const observer = new IntersectionObserver(
			([entry]) => {
				const wasIntersecting = isIntersectingRef.current;
				const nowIntersecting = entry.isIntersecting;

				isIntersectingRef.current = nowIntersecting;

				// Element entered viewport while visible
				if (
					nowIntersecting &&
					isVisibleRef.current &&
					!wasIntersecting
				) {
					visibilityStartTimeRef.current = performance.now();
				}

				// Element left viewport while visible
				if (
					!nowIntersecting &&
					wasIntersecting &&
					isVisibleRef.current &&
					visibilityStartTimeRef.current !== null
				) {
					const visibleDuration =
						performance.now() - visibilityStartTimeRef.current;
					totalVisibleTimeRef.current += visibleDuration;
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
		};
	}, [ref]);

	// Track visibility changes
	useEffect(() => {
		// Component became visible and is in viewport
		if (
			isVisible &&
			isIntersectingRef.current &&
			visibilityStartTimeRef.current === null
		) {
			visibilityStartTimeRef.current = performance.now();
		}

		// Component became hidden - finalize timing
		if (!isVisible && visibilityStartTimeRef.current !== null) {
			const visibleDuration =
				performance.now() - visibilityStartTimeRef.current;
			totalVisibleTimeRef.current += visibleDuration;
			visibilityStartTimeRef.current = null;
		}
	}, [isVisible]);

	return {
		totalVisibleTime: totalVisibleTimeRef.current,
	};
};
