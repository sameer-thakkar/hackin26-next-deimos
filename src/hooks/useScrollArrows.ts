import { useCallback, useRef, useState } from 'react';

/**
 * Manages left/right arrow visibility and scroll behaviour for a
 * horizontally scrollable container.
 *
 * Attach `scrollRef` to the scroll container and call `updateArrows`
 * on its `onScroll` event. `prevSlide`/`nextSlide` scroll by one full
 * container width so the step size automatically adapts to layout changes.
 *
 * @example
 * const { scrollRef, showLeftArrow, showRightArrow, prevSlide, nextSlide, updateArrows } = useScrollArrows();
 * <div ref={scrollRef} onScroll={updateArrows}>...</div>
 * <NavigationButtons prevSlide={prevSlide} nextSlide={nextSlide} ... />
 */

interface UseScrollArrowsResult {
	scrollRef: React.RefObject<HTMLDivElement>;
	showLeftArrow: boolean;
	showRightArrow: boolean;
	prevSlide: () => void;
	nextSlide: () => void;
	updateArrows: () => void;
}

export const useScrollArrows = (): UseScrollArrowsResult => {
	const scrollRef = useRef<HTMLDivElement>(null);
	const [showLeftArrow, setShowLeftArrow] = useState(false);
	const [showRightArrow, setShowRightArrow] = useState(true);

	const updateArrows = useCallback(() => {
		const el = scrollRef.current;
		if (!el) return;
		setShowLeftArrow(el.scrollLeft > 0);
		setShowRightArrow(el.scrollLeft + el.clientWidth < el.scrollWidth - 1);
	}, []);

	const prevSlide = useCallback(() => {
		const el = scrollRef.current;
		if (!el) return;
		el.scrollBy({ left: -el.clientWidth, behavior: 'smooth' });
	}, []);

	const nextSlide = useCallback(() => {
		const el = scrollRef.current;
		if (!el) return;
		el.scrollBy({ left: el.clientWidth, behavior: 'smooth' });
	}, []);

	return {
		scrollRef,
		showLeftArrow,
		showRightArrow,
		prevSlide,
		nextSlide,
		updateArrows,
	};
};
