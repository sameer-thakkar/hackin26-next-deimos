import { ReactNode } from 'react';

export interface IYoutubeVideoProps {
	videoUrl: string;
	isMobile?: boolean;
	children?: ReactNode;
	loop?: boolean;
	fullscreenOnPlay?: boolean;
	onStart?: () => void;
}
