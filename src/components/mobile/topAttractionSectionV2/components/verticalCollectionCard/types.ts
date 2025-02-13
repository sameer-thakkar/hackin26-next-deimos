export type TVerticalCollectionCardProps = {
	collectionInfo: Record<string, any>;
	index: number;
	lang: string;
	parentIdentifier?: string;
	sectionDataPayload?: Record<string, any>;
	variant: 'default' | 'top-attraction';
	handleCardClick: (
		event: React.MouseEvent<HTMLDivElement, MouseEvent>,
	) => void;
	isExperienceCardsVisible: boolean;
};

export type TCityLastMonthBookingsData = {
	collectionId: number;
	visibleBookingsCount: string;
};
