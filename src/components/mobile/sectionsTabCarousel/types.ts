import type { SectionTabInfo } from 'Components/desktop/sectionsTabCarousel/interface';

export type TSectionTabsCarouselProps = {
	isOnCollectionsPage?: boolean;
	onOverrideLazyload: () => void;
	onSectionTabClick?: (args: {
		sectionTabInfo: SectionTabInfo;
		index: number;
	}) => void;
	sectionTabsInfo: SectionTabInfo[];
	topOffset?: number;
	resetAtTop?: boolean;
};
