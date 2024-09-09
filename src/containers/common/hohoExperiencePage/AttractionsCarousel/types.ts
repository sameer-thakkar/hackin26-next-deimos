export type TAttractionsCarousel = {
	routeSectionsData: Record<string, any>[];
	index: number;
	tgid: number;
	showHoHoExperimentV2?: boolean;
};

export type TAttractionsList = {
	name: string;
	imageUrl: string;
	stopName: string;
};

export type TAttractionCard = TAttractionsList & {
	index: number;
	isMobile?: boolean;
};
