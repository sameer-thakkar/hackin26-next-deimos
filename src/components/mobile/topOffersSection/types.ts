export type TTopOffersProps = {
	onScrollIntoView?: (ref: React.RefObject<HTMLElement>) => void;
	entityType?: string;
	entityId?: string;
	sortType?: string;
	filterType?: string;
	sectionTitle: string;
};
