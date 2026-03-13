import type { RefObject } from 'react';

export type TFloatingActionButtonProps = {
	/** Ref to the target section to scroll to */
	targetSectionRef: RefObject<HTMLElement>;
	/** Callback to track CTA click */
	onTrackCTA: () => void;
	/** Controls visibility of the floating button */
	isVisible: boolean;
	/** Text to display on the button */
	buttonText: string;
	/** Button size variant - 'small' for mobile, 'medium' for desktop */
	size?: 'small' | 'medium';
	/** Offset from top when scrolling (in pixels) */
	scrollTopOffset?: number;
	/** Delay before scrolling (in milliseconds) - useful for mobile */
	scrollDelay?: number;
	/** Optional callback after scroll completes */
	onScrollComplete?: () => void;
};
