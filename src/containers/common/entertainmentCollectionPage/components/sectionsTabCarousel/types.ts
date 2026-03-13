export type TSectionsTabCarouselProps = {
	collectionId: string;
	onOverrideLazyload?: () => void;
	resetAtTop?: boolean;
	showIcons?: boolean;
	wrapperClassName?: string;
	hide?: boolean;
	topOffset?: {
		dweb: number;
		mweb: number;
	};
	intersectionObserverOptions?: IntersectionObserverInit;
};
