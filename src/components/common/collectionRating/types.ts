export interface TCollectionRatingProps {
	showCollectionRating: boolean;
	ratingsInfo?: TRatingsInfo;
	lang?: string;
}

export interface TRatingsInfo {
	averageRating: number;
	ratingsCount: number;
}
