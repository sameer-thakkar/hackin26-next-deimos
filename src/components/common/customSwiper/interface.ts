import { MutableRefObject } from 'react';

export type SwiperRefActions = {
	nextSlide: () => void;
	prevSlide: () => void;
	scrollToSlide: (index: number) => void;
};

export type SwiperSlideChangedCbProps = {
	index: number;
	isLeftArrowEnabled: boolean;
	isRightArrowEnabled: boolean;
	isScrollCustom?: boolean | null;
};

export type SwiperProps = {
	/** Number of slide to show. Mutually exclusive with "slideWidth" */
	slidesToShow?: number;
	slideWidth?: 'variable' | string;
	slidesToScrollBy?: number;
	transition?: 'slide-in' | 'fade-in';
	rtl?: boolean;
	loop?: boolean;
	batching?: boolean;
	renderBatchSize?: number;
	pauseAutoPlayOnHover?: boolean;
	autoPlay?: boolean;
	autoPlayTimeMs?: number;
	onSlideChanged?: (props: SwiperSlideChangedCbProps) => void;
	nextPrevControls?: 'show' | 'show-on-hover' | 'hide';
	nextPrevControlSize?: 'medium' | 'small';
	showBlurNearEdges?: boolean;
	blurWidthInPx?: number;
	paginationDots?: boolean;
	paginationDotsPosX?: string | undefined;
	paginationDotsPosY?: string | undefined;
	nextPrevControlPosX?: 'edge' | string | undefined;
	nextPrevControlPosY?: string | undefined;
	swiperRef?: MutableRefObject<SwiperRefActions | null>;
	children: React.ReactNode[];
	beforeChangeCallback?: (index: number) => void;
	allowLoopOnMobile?: boolean;
	hasRoundedCorners?: boolean;
	onChevronClick?: (direction: 'forward' | 'backward') => void;
};

export type SwiperIndexRange = {
	lower: number;
	upper: number;
};

export type SwiperDirection = 'forward' | 'backward';
