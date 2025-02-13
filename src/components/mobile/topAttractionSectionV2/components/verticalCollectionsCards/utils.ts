import {
	SCROLL_OFFSET,
	SCROLL_OFFSET_BOTTOM,
	SCROLL_OFFSET_PADDING,
} from 'Components/mobile/topAttractionSectionV2/components/verticalCollectionsCards/constants';

export const scrollToCard = (cardElement: Element) => {
	requestAnimationFrame(() => {
		if (!cardElement) return;

		const cardRect = cardElement.getBoundingClientRect();
		const isFullyVisible =
			cardRect.top >= SCROLL_OFFSET &&
			cardRect.bottom <= window.innerHeight - SCROLL_OFFSET;

		if (!isFullyVisible) {
			let scrollOffset =
				SCROLL_OFFSET - cardRect.top + SCROLL_OFFSET_PADDING;
			if (cardRect.top < SCROLL_OFFSET) {
				scrollOffset = -1 * (SCROLL_OFFSET - cardRect.top);
			} else if (cardRect.bottom > window.innerHeight - SCROLL_OFFSET) {
				scrollOffset =
					1 *
					(cardRect.bottom -
						(window.innerHeight -
							SCROLL_OFFSET_BOTTOM +
							SCROLL_OFFSET_PADDING));
			}

			const currentScroll = window.scrollY;
			const scrollTo = currentScroll + scrollOffset;
			if (!scrollTo) return;

			document.documentElement.animate(
				[{ scrollTop: currentScroll }, { scrollTop: scrollTo }],
				{
					duration: 300,
					easing: 'cubic-bezier(0.7, 0, 0, 1)',
					fill: 'forwards',
				},
			).onfinish = () => {
				window.scrollTo({
					top: scrollTo,
					behavior: 'smooth',
				});
			};
		}
	});
};
