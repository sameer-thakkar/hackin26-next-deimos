import type { RefObject } from 'react';

export type TBaseProps = {
	storyIndex: number;
	reviewMedias: { url: string }[];
	content?: string | null;
	rating?: number;
	customerName: string;
	customerCountryCode?: string | null;
	customerCountryName?: string | null;
	reviewerImgUrl: string;
	reviewTime?: number | null;
};

export type TProps = TBaseProps & {
	readMore: boolean;
	toggleContent: () => void;
	showMoreBtn: boolean;
	children?: JSX.Element;
	isActive?: boolean;
	reviewIndex?: number;
	onHold?: () => void;
	onHoldLeave?: () => void;
	hideCarousel?: () => void;
};

export type TUseReviewStoryProps = {
	reviewIndex?: number;
	storyIndex: number;
	reviewMedias: { url: string }[];
	/**
	 * `storyRef` is required if we are not
	 * passing `reviewIndex` property.
	 */
	storyRef?: RefObject<HTMLDivElement | null>;
	onEnd?: (fullscreenExited?: boolean) => void;
	fullscreenProps?: {
		containerRef: RefObject<HTMLDivElement | null>;
	};
	hideCarousel?: () => void;
	skipFullscreen?: boolean;
};
