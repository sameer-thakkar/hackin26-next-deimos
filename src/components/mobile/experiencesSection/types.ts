export type TProductCardWrapperProps = {
	id: number;
	showBooster?: boolean;
	showDescriptors?: boolean;
	productCardPosition: number;
	onCardView?: (data: TTrackCardDataProps) => void;
	trackCardClick?: (data: TTrackCardDataProps) => void;
};

export type TTrackCardDataProps = {
	id: string | number;
	cardData: {
		name: string;
		cityCode: string;
		primaryCollection: {
			id: string;
		};
		primaryCategory: {
			id: string;
		};
	};
};
