export type TMastheadSectionProps = {
	collectionId: string;
	onReadMoreClick?: () => void;
	secondaryCityCode?: string;
};

export type TGetBannerBadgesParams = {
	ratingsInfo?: {
		ratingsCount: number;
		averageRating: number;
	};
	isPartner: boolean;
};

export type TUseMastheadDataOptions = {
	collectionId: string;
	secondaryCityCode?: string;
};
