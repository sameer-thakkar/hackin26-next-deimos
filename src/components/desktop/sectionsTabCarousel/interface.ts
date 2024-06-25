export type SectionTabsCarouselProps = {
	onOverrideLazyload?: () => void;
	sectionTabInfos: SectionTabInfo[];
	topOffset?: number;
	isOnCollectionsPage?: boolean;
	resetAtTop?: boolean;
	bgColor?: string;
};

export type SectionTabInfo = {
	type: string;
	tourGroups: Record<string, any>[];
	title: string;
	entityId: string;
	isCategory: boolean;
	lazyContainerId: string;
};
