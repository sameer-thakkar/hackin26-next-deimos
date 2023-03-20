interface ICarouselImage {
	url: string;
	alt: string;
	title: string;
}

export interface IVideoCarousel {
	videoUrl?: string;
	images: ICarouselImage[];
	className?: string;
	width?: number;
	height?: number;
	trackExperienceVideoViewed: () => void;
	trackExperienceImageScrolled: (index: number) => void;
}

export interface IImageCarouselProps {
	onIndexChange: (index: number, deliberate?: boolean) => void;
	imageComps: JSX.Element[];
}
