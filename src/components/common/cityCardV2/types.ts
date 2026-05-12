import type { MouseEventHandler } from 'react';

export type TCityCardV2Props = {
	city?: any;
	className?: string;
	clickUrl?: string;
	pageHref?: string;
	onClick?: MouseEventHandler<HTMLDivElement>;
	showDiscoverableOnly?: boolean;
	ranking?: number;
	sectionName?: string;
	renderImageInServer?: boolean;
};
