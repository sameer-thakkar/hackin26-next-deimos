export type TCollectionReviewsSwipesheet = {
	collectionId: string;
	onCtaClick: () => void;
	open: boolean;
	setOpen: (open: boolean) => void;
	containerRef: React.RefObject<HTMLDivElement>;
};
