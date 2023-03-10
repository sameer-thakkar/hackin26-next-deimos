import { ReactNode } from 'react';

export interface IYoutubeVideoProps {
	videoId: string;
	isMobile?: boolean;
	children?: ReactNode;
	loop?: boolean;
	fullscreenOnPlay?: boolean;
	onStart?: () => void;
}
