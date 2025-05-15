export type SectionTabsCarouselProps = {
	onOverrideLazyload?: () => void;
	sectionTabInfos: SectionTabInfo[];
	topOffset?: number;
	isOnCollectionsPage?: boolean;
	resetAtTop?: boolean;
	bgColor?: string;
	onSectionTabClick?: (args: {
		sectionTabInfo: SectionTabInfo;
		index: number;
	}) => void;
	showIcons?: boolean;
	wrapperClassName?: string;
	hide?: boolean;
};

export type SectionTabInfo = {
	type: string;
	tourGroups: Record<string, any>[];
	title: string;
	entityId?: string;
	isCategory?: boolean;
	lazyContainerId: string;
	icon?: React.ReactNode;
};
