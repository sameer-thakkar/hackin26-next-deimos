import type { TBrandPosItem } from '@headout/espeon/components/BrandPosition';

export type TBrandPositionCarouselVariant =
	| 'default'
	| 'cityPageMweb'
	| 'globalHomeMweb';

export type TBrandPositionCarouselProps = {
	isMobile?: boolean;
	variant?: TBrandPositionCarouselVariant;
	heading?: string;
	cards?: TBrandPosItem[];
	lang?: string;
};
