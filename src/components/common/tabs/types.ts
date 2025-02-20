import type { MouseEventHandler, ReactElement, ReactNode } from 'react';

export type TTabProps = {
	children: ReactNode;
	value: number | string;
	onClick: MouseEventHandler<HTMLButtonElement>;
	className?: string;
};

export type TTabPanelProps = {
	children: ReactElement;
	active: boolean;
	className?: string;
	isPopupItem?: boolean;
};

export type TTabsProps = {
	selectedTab: number | string;
	children: ReactElement[];
};
