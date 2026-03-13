import type React from 'react';

import type { TOnixIconName } from '@headout/onix/web/utils/types';

export type TSectionTabInfo = {
	type: string;
	tourGroups: Record<string, any>[];
	title: string;
	entityId?: string;
	isCategory?: boolean;
	lazyContainerId: string;
	icon?: React.ReactNode;
	iconName?: TOnixIconName;
};

export type TSectionTabsCarouselProps = {
	sectionTabInfos: TSectionTabInfo[];
	topOffset?: number;
	onOverrideLazyload?: () => void;
	onSectionTabClick?: (args: {
		sectionTabInfo: TSectionTabInfo;
		index: number;
	}) => void;
	showIcons?: boolean;
	resetAtTop?: boolean;
	wrapperClassName?: string;
	hide?: boolean;

	// Platform prop
	isMobile?: boolean;

	// Desktop-specific
	isOnCollectionsPage?: boolean;
	bgColor?: string;

	// Mobile-specific
	intersectionObserverOptions?: IntersectionObserverInit;
};
