import type { Dispatch, SetStateAction } from 'react';

import type { TCollection } from 'ReduxTypes/collection';

export type TCollectionSliderCardProps = {
	collection: TCollection;
	rank?: number;
	onMouseEnter?: (collection: any) => void;
	onMouseLeave?: (collection: any) => void;
	// Adaptive Expand can be used in case of carousels so that it expands accordingly to the space left in the visible screen
	// -> For eg: if there is no space to the right, the card expands to the left
	useAdaptiveExpand?: boolean;
	visibleIndices?: Set<number>;
	setVisibleIndices?: Dispatch<SetStateAction<Set<number>>>;
	expandedCardId?: number | null;
	isLateralCarousel?: boolean;
	isExpanded?: boolean;
	setInitialCarouselScroll?: Dispatch<SetStateAction<number>>;
	carouselGap?: number;
	isTwoCardVariant?: boolean;
	additionalDataEventProperties?: Record<string, any>;
	showPoiInfo?: boolean;
	animateLastCard?: boolean;
};
