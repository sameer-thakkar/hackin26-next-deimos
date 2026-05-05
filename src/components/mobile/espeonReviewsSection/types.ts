import type {
	EReviewRatingFilter,
	EReviewSortType,
} from '@headout/espeon/types';

export interface IEspeonMobileReviewSectionProps {
	userReviews?: any[];
	averageRating?: number;
	collapsed?: boolean;
	onShowMoreClick?: (...args: any[]) => any;
	reviewsCount?: number;
	ratingsCount?: number;
	ratingsSplit?: any;
	reviewCountries?: any;
	product?: any;
	trackReviewsClicks?: (...args: any[]) => any;
	showSortOption?: boolean;
	sortType?: string;
	currentLanguage?: string;
	fetchTravelerMedia?: any;
	paginationStep?: number;
	isOnSelectPage?: boolean;
	topReviews?: any[];
	hideUserMedia?: boolean;
	isInModal?: boolean;
	initialReviewRatingFilter?: EReviewRatingFilter | null;
	initialReviewSortType?: EReviewSortType | null;
	initialMediaFilter?: boolean;
	onReviewFilterChange?: (filter: EReviewRatingFilter | null) => void;
	onReviewSortChange?: (sort: EReviewSortType | null) => void;
	onMediaFilterChange?: (hasMediaFilter: boolean) => void;
	reduxState?: any;
	shouldAutoFetchOnOpen?: boolean;
}
