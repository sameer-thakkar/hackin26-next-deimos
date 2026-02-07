import type { RecipeVariantProps } from '@headout/pixie/css';

import type { HowHOWorksCarouselStyles } from './styles';

// T prefix following oak-mcp convention
export type THowHOWorksCarouselVariants = RecipeVariantProps<
	typeof HowHOWorksCarouselStyles
>;

export type THowItWorksSlide = {
	id: string;
	title: string;
	description: string;
	imageUrl: string;
	videoUrl?: string;
	backgroundImage?: string;
};

export type THowHOWorksCarouselProps = {
	slides?: THowItWorksSlide[];
	autoPlayTimeMs?: number;
	showNavigation?: boolean;
	loop?: boolean;
	heading?: string;
	subtext?: string;
	className?: string;
	onSlideChange?: (slideIndex: number) => void;
} & THowHOWorksCarouselVariants;
