import type { TReviewsMediaFetcher } from '@headout/espeon/components/modals/AllReviewsModal';
import type { TVerticalReviewsSectionProps } from '@headout/espeon/components/ReviewsSection';
import type {
	EReviewRatingFilter,
	EReviewSortType,
	TReview,
} from '@headout/espeon/types';

import {
	createTrackingHandler,
	getExperiencePageEventCommonProperties,
	trackEvent,
} from 'Utils/analytics';
import fetchWrapper from 'Utils/fetchWrapper';
import { getApiCDNBaseUrlV2 } from 'Utils/urlUtils';
import type { TIntlAdapter } from 'I18n/types';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';

/**
 * Fetches review media data using the fetchWrapper utility
 * Based on the fetchTravelerMediaByTgid thunk API endpoint
 */
const fetchReviewMedia = async ({
	tgId,
	language = 'en',
	limit = 5,
	offset = 0,
	intl,
}: {
	tgId: string | number;
	language?: string;
	limit?: number;
	offset?: number;
	intl: TIntlAdapter;
}) => {
	try {
		const baseUrl = getApiCDNBaseUrlV2();

		const params = {
			language: language.toUpperCase(),
			limit,
			offset,
		};
		const url = new URL(
			`${baseUrl}/api/v6/tour-groups/${tgId}/review-medias/`,
		);
		Object.entries(params).forEach(([key, value]) => {
			if (value !== undefined && value !== null) {
				url.searchParams.append(key, String(value));
			}
		});

		const response = await fetchWrapper(url.toString(), { intl });
		const data = await response.json();

		return {
			success: true,
			data,
			url,
		};
	} catch (error) {
		return {
			success: false,
			error,
			data: null,
		};
	}
};

/**
 * Creates tracking context for the ReviewsSection component
 */
export const createTrackingContext = ({
	product,
	onReviewFilterChange,
	onMediaFilterChange,
	onReviewSortChange,
}: {
	product: any;
	onReviewFilterChange?: (ratingFilter: EReviewRatingFilter | null) => void;
	onMediaFilterChange?: (showOnlyReviewsWithMedia: boolean) => void;
	onReviewSortChange?: (sortType: EReviewSortType) => void;
}): TVerticalReviewsSectionProps['trackingContext'] => ({
	verticalReviewsSection: {
		onViewed: createTrackingHandler(
			ANALYTICS_EVENTS.EXPERIENCE_PAGE_SECTION_VIEWED,
			{
				[ANALYTICS_PROPERTIES.SECTION]: 'Reviews',
				...getExperiencePageEventCommonProperties(product),
			},
		),
		onLoadMore: (params: { currentCount: number; newCount: number }) => {
			trackEvent({
				eventName: ANALYTICS_EVENTS.SHOW_MORE_REVIEWS_CLICKED,
				...getExperiencePageEventCommonProperties(product),
				[ANALYTICS_PROPERTIES.CURRENT_COUNT]: params.currentCount,
				[ANALYTICS_PROPERTIES.NEW_COUNT]: params.newCount,
			});
		},
	},
	filters: {
		onRatingFilterClicked: (
			showOnlyReviewsWithMedia: boolean,
			ratingFilter: EReviewRatingFilter | null,
			_currentSortType: EReviewSortType, // espeon passes current sort as context, not a new value — do not forward
		) => {
			// Call parent callbacks
			onReviewFilterChange?.(ratingFilter);
			onMediaFilterChange?.(showOnlyReviewsWithMedia);

			trackEvent({
				eventName: ANALYTICS_EVENTS.REVIEW_FILTER_CLICKED,
				...getExperiencePageEventCommonProperties(product),
				[ANALYTICS_PROPERTIES.FILTER_CRITERIA]: showOnlyReviewsWithMedia
					? 'With Media'
					: ratingFilter,
			});
		},
		onSortTypeClicked: (
			_showOnlyReviewsWithMedia: boolean,
			_ratingFilter: EReviewRatingFilter | null,
			sortType: EReviewSortType,
		) => {
			// Call parent callbacks
			onReviewSortChange?.(sortType);

			trackEvent({
				eventName: ANALYTICS_EVENTS.REVIEW_SORT_BY_CLICKED,
				...getExperiencePageEventCommonProperties(product),
				'Sorting Criteria': sortType,
			});
		},
	},
	reviewStoryCarousel: {
		onNext: createTrackingHandler(
			ANALYTICS_EVENTS.REVIEW_STORY_NAVIGATION,
			{
				...getExperiencePageEventCommonProperties(product),
				[ANALYTICS_PROPERTIES.DIRECTION]: 'Next',
			},
		),
		onPrevious: createTrackingHandler(
			ANALYTICS_EVENTS.REVIEW_STORY_NAVIGATION,
			{
				...getExperiencePageEventCommonProperties(product),
				[ANALYTICS_PROPERTIES.DIRECTION]: 'Previous',
			},
		),
		onClose: createTrackingHandler(ANALYTICS_EVENTS.REVIEW_STORY_CLOSED, {
			...getExperiencePageEventCommonProperties(product),
		}),
	},
	trustOverlay: {
		onViewed: createTrackingHandler(
			ANALYTICS_EVENTS.REVIEW_TRUST_BANNER_OPENED,
			{
				...getExperiencePageEventCommonProperties(product),
			},
		),
		onClicked: createTrackingHandler(
			ANALYTICS_EVENTS.REVIEW_TRUST_BANNER_CLICKED,
			{
				...getExperiencePageEventCommonProperties(product),
			},
		),
		onClosed: createTrackingHandler(
			ANALYTICS_EVENTS.REVIEW_TRUST_BANNER_CLOSED,
			{
				...getExperiencePageEventCommonProperties(product),
			},
		),
	},
	aggregatedCountries: {
		onViewed: createTrackingHandler(
			ANALYTICS_EVENTS.EXPERIENCE_PAGE_SECTION_VIEWED,
			{
				[ANALYTICS_PROPERTIES.SECTION]: 'Aggregate Countries',
				...getExperiencePageEventCommonProperties(product),
			},
		),
	},
	guestSnapshots: {
		onImageClicked: (review: TReview, imageIndex: number) => {
			trackEvent({
				eventName: ANALYTICS_EVENTS.GUEST_SNAPHOSTS_CLICKED,
				...getExperiencePageEventCommonProperties(product),
				[ANALYTICS_PROPERTIES.REVIEW_ID]: review.id,
				[ANALYTICS_PROPERTIES.POSITION]: imageIndex + 1,
			});
		},
	},
	reviewCard: {
		onTranslationToggled: (shouldTranslate = false) => {
			const action = shouldTranslate
				? 'Translate Review'
				: 'View Original';
			trackEvent({
				eventName: ANALYTICS_EVENTS.REVIEW_LOC,
				Action: action,
			});
		},
		onReadMoreClicked: (rating: number, isMediaPresent = false) => {
			trackEvent({
				eventName: ANALYTICS_EVENTS.READ_MORE_CLICKED,
				[ANALYTICS_PROPERTIES.RATING]: rating,
				[ANALYTICS_PROPERTIES.IS_MEDIA_PRESENT]: isMediaPresent,
			});
		},
	},
});

// Utility functions for creating component configurations
export const createRatingsDisplay = ({
	exposeRatings,
	ratingsCount,
	averageRating,
	ratingsSplit,
}: {
	exposeRatings?: boolean;
	ratingsCount?: number;
	averageRating?: number;
	ratingsSplit?: any;
}): TVerticalReviewsSectionProps['ratingsDisplay'] => {
	if (!exposeRatings || !ratingsCount || !averageRating) return null;

	return {
		overallRating: averageRating,
		totalRatings: ratingsCount,
		ratingBreakdown: Object.entries(ratingsSplit)
			.reverse()
			.map(([rating, count]) => ({
				stars: Number(rating),
				count: Number(count),
			}))
			.filter(({ stars }) => stars > 0),
	};
};

export const createAggregatedCountries = ({
	reviewCountries,
	exposeCountryBanner,
}: {
	reviewCountries?: any;
	exposeCountryBanner?: boolean;
}): TVerticalReviewsSectionProps['aggregatedCountries'] => {
	if (!exposeCountryBanner) {
		return null;
	}

	if (!reviewCountries?.countries?.length) {
		return null;
	}

	if (reviewCountries.countries.length <= 5) {
		return null;
	}

	return {
		reviewCountries: {
			countries: reviewCountries.countries,
			count: reviewCountries.count ?? reviewCountries.countries.length,
		},
	};
};

export const createGuestSnapshots = ({
	id,
	language,
	travelerMediaData,
	intl,
	isMobile = false,
}: {
	id: string | number;
	language: string;
	travelerMediaData?: any;
	intl: TIntlAdapter;
	isMobile?: boolean;
}): TVerticalReviewsSectionProps['guestSnapshots'] => {
	return {
		reviewsFetcher: async ({ offset, limit }) => {
			const result = await fetchReviewMedia({
				tgId: id,
				language,
				limit,
				offset,
				intl,
			});

			if (result.success && result.data) {
				const { items = [], nextOffset = null } = result.data ?? {};
				return {
					reviews: items,
					hasMore: nextOffset !== null,
				};
			}

			// Fallback to existing travelerMediaData if fetchReviewMedia fails
			return {
				reviews: travelerMediaData?.reviews ?? [],
				hasMore: (travelerMediaData?.nextOffset ?? null) !== null,
			};
		},
		reviewsPerPage: 5,
		isMobile,
		showHeader: true,
		lang: language as any,
	};
};

export const createReviewsMediaFetcher = ({
	language = 'en',
	intl,
}: {
	language?: string;
	intl: TIntlAdapter;
}): TReviewsMediaFetcher => {
	return async ({ tgid, offset = 0, limit = 5 }) => {
		const result = await fetchReviewMedia({
			tgId: tgid,
			language,
			limit,
			offset,
			intl,
		});

		if (result.success && result.data) {
			return {
				items: result.data.items ?? [],
				nextOffset: result.data.nextOffset ?? null,
			};
		}

		return { items: [], nextOffset: null };
	};
};

export const createModalConfig = ({
	showPopup,
	collapsed,
	onShowAllClick,
	modalRef,
	shouldAutoFetchOnOpen,
}: {
	showPopup?: boolean;
	collapsed?: boolean;
	onShowAllClick?: () => void;
	modalRef?: React.RefObject<any>;
	shouldAutoFetchOnOpen?: boolean;
}): TVerticalReviewsSectionProps['modalConfig'] => {
	if (!showPopup) return null;

	return {
		isModal: !collapsed,
		openModal: () => {
			onShowAllClick?.();
			modalRef?.current?.open?.();
		},
		shouldAutoFetchOnOpen,
	};
};
