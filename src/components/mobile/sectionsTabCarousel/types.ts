import type { SectionTabInfo } from 'Components/desktop/sectionsTabCarousel/interface';

export type TSectionTabsCarouselProps = {
	showIcons?: boolean;
	onOverrideLazyload: () => void;
	onSectionTabClick?: (args: {
		sectionTabInfo: SectionTabInfo;
		index: number;
	}) => void;
	sectionTabsInfo: SectionTabInfo[];
	topOffset?: number;
	resetAtTop?: boolean;
	intersectionObserverOptions?: IntersectionObserverInit;
	wrapperClassName?: string;
	hide?: boolean;
};
