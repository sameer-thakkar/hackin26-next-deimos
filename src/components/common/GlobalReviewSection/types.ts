import type { MutableRefObject } from 'react';

export type TGlobalReviewSectionProps = {
	onScrollIntoView: (ref: any) => void;
	isMobile?: boolean;
};

export type TGlobalReviewHeadingProps = {
	isMobile: boolean;
	headingParts: string[];
	lottieContainerRef: MutableRefObject<HTMLDivElement | null>;
};
