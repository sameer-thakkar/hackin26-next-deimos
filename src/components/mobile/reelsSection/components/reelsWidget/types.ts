export type TReelWidgetProps = {
	carouselRef: React.RefObject<HTMLDivElement>;
	stories: any[];
	openReelPopup: (index: number) => void;
};
