import type { Dispatch, SetStateAction } from 'react';

import type { MediaType, TMedia } from 'ReduxTypes/generics';

export type TSliderCardProps = {
	rank?: number;
	showRankTag?: boolean;
	scaleUpEffect?: boolean;
	expandedContentHeight?: string;
	expandedContentLineClamp?: number;
	onMouseEnter?: (index: number) => void;
	onMouseLeave?: (index: number) => void;
	// Adaptive Expand can be used in case of carousels so that it expands accordingly to the space left in the visible screen
	// -> For eg: if there is no space to the right, the card expands to the left
	useAdaptiveExpand?: boolean;
	visibleIndices?: Set<number>;
	setVisibleIndices?: Dispatch<SetStateAction<Set<number>>>;
	expandedCardId?: number | null;
	isExpanded?: boolean;
	setInitialCarouselScroll?: Dispatch<SetStateAction<number>>;
	carouselGap?: number;
	isTwoCardVariant?: boolean;
	index: number;
	trackCardExpanded?: () => void;
	trackCardInView?: (index: number) => void;
	cardContentBody: (ref: React.RefObject<any>) => JSX.Element;
	cardContentFooter?: () => JSX.Element;
	noDescription?: boolean;
	skipWidthTransition?: boolean;
	urlSlug?: string;
	onClick?: React.MouseEventHandler;
	media: {
		image: TMedia<MediaType.IMAGE>;
		video: TMedia<MediaType.VIDEO> | null;
	};
};
