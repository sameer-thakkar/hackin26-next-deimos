import type { ReactNode } from 'react';
import type { PlyrEvent } from 'plyr';

export interface IYoutubeVideoProps {
	autoplay?: boolean;
	videoUrl: string;
	thumbnailUrl?: string;
	isMobile?: boolean;
	children?: ReactNode;
	loop?: boolean;
	fullscreenOnPlay?: boolean;
	onStart?: () => void;
	onPlay?: () => void;
	onPause?: () => void;
	onReady?: (event: PlyrEvent) => void;
	containerClass?: string;
}
