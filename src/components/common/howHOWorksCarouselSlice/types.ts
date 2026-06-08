import type { THowHoWorksCarouselOverrideStyles } from '@headout/espeon/components/common/HowHOWorksCarousel';

export type THowHOWorksCarouselSliceProps = {
	isMobile?: boolean;
	sectionViewedEvent: string;
	className?: string;
	overrideStyles?: THowHoWorksCarouselOverrideStyles;
	sectionRank?: number;
};
