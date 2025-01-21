export type TAttractionsCarouselImageDimensions = {
	width: number;
	height: number;
};

export type TAttractionsCarousel = {
	routeSectionsData: Record<string, any>[];
	index: number;
	tgid: number;
	showHoHoExperimentV2?: boolean;
	imageDimensions?: TAttractionsCarouselImageDimensions;
};

export type TAttractionsList = {
	name: string;
	imageUrl: string;
	stopName: string;
};

export type TAttractionCard = TAttractionsList & {
	index: number;
	isMobile?: boolean;
	imageDimensions?: TAttractionsCarouselImageDimensions;
};
