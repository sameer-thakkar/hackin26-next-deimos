export type TCuratedCollectionHeaderProps = {
	id: number;
	poiCount: number;
	displayName: string;
	subtext: string;
	cityCode: string;
	hasReviews: boolean;
	hasOverview?: boolean;
	hideCityRanking?: boolean;
	hideButtonCards?: boolean;
	isCityPage?: boolean;
	image?: string;
	video?: string;
	ratingsInfo?: {
		ratingsCount: number;
		averageRating: number;
	};
	collectionRanking?: {
		rank: number;
		totalCount: number;
	};
	onReviewsClick?: () => void;
	onOverviewClick?: () => void;
	onReadMoreClick?: () => void;
};
