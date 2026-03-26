import { useEffect, useRef } from 'react';

interface UseGradientScrollParams {
	isMobile: boolean;
	reviewCount: number;
	isLoading: boolean;
}

export const useGradientScroll = ({
	isMobile,
	reviewCount,
	isLoading,
}: UseGradientScrollParams) => {
	const swiperContainerRef = useRef<HTMLDivElement | null>(null);
	const gradientElementRef = useRef<HTMLDivElement | null>(null);
	const rightGradientElementRef = useRef<HTMLDivElement | null>(null);
	const lastCardRef = useRef<HTMLDivElement | null>(null);
	const scrollTimeoutRef = useRef<NodeJS.Timeout | null>(null);
	const isLastCardVisibleRef = useRef(false);

	useEffect(() => {
		if (
			isMobile ||
			!swiperContainerRef.current ||
			!gradientElementRef.current ||
			!rightGradientElementRef.current ||
			!lastCardRef.current
		)
			return;

		const swiperWrapper =
			swiperContainerRef.current.querySelector<HTMLDivElement>(
				'[data-swiper-slides-wrapper]',
			);
		const gradientEl = gradientElementRef.current;
		const rightGradientEl = rightGradientElementRef.current;

		if (!swiperWrapper) return;

		const updateLeftGradientOpacity = (
			opacity: number,
			instant = false,
		) => {
			if (instant) {
				gradientEl.style.transition = 'none';
			} else {
				gradientEl.style.transition = 'opacity 0.7s ease-in-out';
			}
			gradientEl.style.opacity = String(opacity);
		};

		const updateRightGradientOpacity = (opacity: number) => {
			rightGradientEl.style.transition = 'opacity 0.5s ease-in-out';
			rightGradientEl.style.opacity = String(opacity);
		};

		const updateGradients = (leftOpacity: number, instant = false) => {
			updateLeftGradientOpacity(leftOpacity, instant);
			updateRightGradientOpacity(1 - leftOpacity);
		};

		// Initialize: left hidden, right visible
		updateGradients(0);

		// Scroll listener: show left gradient instantly on scroll, settle after stop
		const handleScroll = () => {
			updateLeftGradientOpacity(1, true);

			if (!isLastCardVisibleRef.current) {
				updateRightGradientOpacity(1);
			}

			if (scrollTimeoutRef.current) {
				clearTimeout(scrollTimeoutRef.current);
			}

			scrollTimeoutRef.current = setTimeout(() => {
				const leftOpacity = isLastCardVisibleRef.current ? 1 : 0;
				updateGradients(leftOpacity);
			}, 400);
		};

		swiperWrapper.addEventListener('scroll', handleScroll, {
			passive: true,
		});

		// Intersection observer: track last card visibility
		const observer = new IntersectionObserver(
			([entry]) => {
				isLastCardVisibleRef.current = entry.isIntersecting;
				const leftOpacity = entry.isIntersecting ? 1 : 0;
				updateGradients(leftOpacity);
			},
			{
				root: swiperWrapper,
				threshold: 1.0,
			},
		);

		observer.observe(lastCardRef.current);

		return () => {
			swiperWrapper.removeEventListener('scroll', handleScroll);
			if (scrollTimeoutRef.current) {
				clearTimeout(scrollTimeoutRef.current);
			}
			observer.disconnect();
		};
	}, [isMobile, reviewCount, isLoading]);

	return {
		swiperContainerRef,
		gradientElementRef,
		rightGradientElementRef,
		lastCardRef,
	};
};
