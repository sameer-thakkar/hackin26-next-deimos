import { ReactNode } from 'react';

export interface IYoutubeVideoProps {
	autoplay?: boolean;
	videoUrl: string;
	isMobile?: boolean;
	children?: ReactNode;
	loop?: boolean;
	fullscreenOnPlay?: boolean;
	onStart?: () => void;
	onPlay?: () => void;
	onPause?: () => void;
}
