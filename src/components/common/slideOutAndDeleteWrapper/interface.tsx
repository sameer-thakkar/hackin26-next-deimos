import type { ReactNode, RefObject } from 'react';

export type SlideOutAndDeleteWrapperProps = {
	children: ReactNode;
	isDeleted: boolean;
	additionHeightForDummy?: number;
	targetRef: RefObject<HTMLElement>;
	animateHeight?: boolean;
	transformTo: string;
	transformDuration: string;
	transformTimingFunction: string;
	transformDelay?: string;
	slidDuration: string;
	slidTimingFunction: string;
	slidDelay?: string;
};
