import { EReviewRatingFilter, EReviewSortType } from '@headout/espeon/types';

import dayjs from 'Utils/dayjsUtil';
import fetch from 'Utils/fetchWrapper';
import { sanitiseURLProtocol } from 'Utils/imageUtils';
import { hashCode } from 'Utils/integerUtils';
import {
	getCityDisplayName,
	getURLSlugForEntity as getCanonicalURLfromProductUtils,
} from 'Utils/productUtils';
import { capitalizeFirstLetter, getFirstName } from 'Utils/stringUtils';
import type { TIntlAdapter } from 'I18n/types';

import type { TReview } from 'ReduxTypes/review';

import {
	HEADOUT_REVIEWER_TAG,
	REVIEWS_PAGINATION_LIMIT,
} from 'Constants/constants';

import { addQueryParamsToUrl, getApiCDNBaseUrlV2 } from './urlUtils';

/** ORIGINAL AUTHOR: Debanwita Mahato
 *
 * Returns reviews with image urls by hashing the reviewer name
 * if hash is even, selects one of the default DPs
 * else selects one of the random DPs
 */
export const getRandomImage = (nonCustomerName: string): string => {
	const userNameHash = hashCode(nonCustomerName);
	const totalAvatarVariants = 24;
	const avatarIndex = userNameHash % totalAvatarVariants;
	const isEvenNameLength = nonCustomerName.length % 2 === 0;
	const finalAvatarIndex =
		isEvenNameLength || avatarIndex === 0 ? avatarIndex + 1 : avatarIndex;

	return `https://cdn-imgix.headout.com/reviews/avatars/Avatar_${finalAvatarIndex}.svg`;
};

export const getReviewsWithImageUrls = (
	reviews: TReview[],
): (TReview & { reviewerImageUrl: string | null | undefined })[] | null => {
	if (!reviews) return null;

	return reviews.map(review => ({
		...review,
		reviewerImageUrl: review.reviewerImgUrl,
	}));
};

export const getReviewsCount = (reviews: any) => {
	if (!reviews) return 0;

	return reviews.filter((review: any) => !!review?.content.length).length;
};

export const getCanonicalURL = ({ product, paramLang }: any) => {
	if (!product) return null;
	return getCanonicalURLfromProductUtils({ product, paramLang });
};

export const getSiteMapMetaData = (product: any, reviews: any) => {
	const { name, imageUploads, reviewsDetails } = product;
	const { averageRating, ratingsCount } = reviewsDetails;
	const imageUrl = imageUploads.length
		? sanitiseURLProtocol(
				imageUploads?.[0]?.url,
				'auto=compress&w=768&h=480&fit=min',
		  )
		: '';

	return reviews.map((review: any) => ({
		'@context': 'https://schema.org/',
		'@type': 'Review',
		itemReviewed: {
			'@type': 'Product',
			image: imageUrl,
			name,
			aggregateRating: {
				'@type': 'AggregateRating',
				ratingValue: averageRating,
				reviewCount: ratingsCount,
			},
		},
		reviewRating: {
			'@type': 'Rating',
			ratingValue: review?.rating,
		},
		name: review?.title,
		author: {
			'@type': 'Person',
			name: review?.nonCustomerName,
		},
		datePublished: dayjs
			.unix(review?.reviewTime / 1000)
			.format('YYYY-MM-DD'),
		reviewBody: review?.content,
		publisher: {
			'@type': 'Organization',
			name: review?.source,
		},
	}));
};

export const getReviewsPageTitle = (product: any) => {
	if (!product) return null;
	return `Reviews - ${product?.name}, ${getCityDisplayName(
		product,
	)} - Headout`;
};

export const getReviewsMetaDescription = (product: any) => {
	if (!product) return null;
	return `Find out what genuine customers are saying about booking ${product?.name} from Headout. Real reviews from real people to get insights before booking online.`;
};

export const getReviewsFromStore = (
	store: any,
	tourGroupId: any,
	filterType: string = 'TOP',
	lang?: string,
) => {
	const reviewStoreKey =
		filterType === 'pinned'
			? evaluatePinnedReviewStoreKey(tourGroupId, lang)
			: evaluateReviewStoreKey(tourGroupId, filterType);
	const legacyReviewStoreKey = evaluateReviewStoreKey(
		tourGroupId,
		filterType,
	);
	const shouldReadLegacyPinnedReviews =
		filterType !== 'pinned' || !lang || lang.toLowerCase() === 'en';

	return (
		store?.byTgIdAndFilter?.[reviewStoreKey] ??
		(shouldReadLegacyPinnedReviews
			? store?.byTgIdAndFilter?.[legacyReviewStoreKey]
			: undefined)
	);
};

export const evaluateReviewStoreKey = (tourGroupId: any, filterType: any) => {
	return `${tourGroupId}-${filterType}`;
};

export const evaluatePinnedReviewStoreKey = (tourGroupId: any, lang = 'en') => {
	return evaluateReviewStoreKey(tourGroupId, `pinned-${lang.toLowerCase()}`);
};

export const getRatingFilterLabel = (
	index: number,
	isLocalized = false,
	intl?: TIntlAdapter,
) => {
	const sortType = Object.values(EReviewRatingFilter)[index];

	if (isLocalized) {
		if (!intl) {
			throw new Error(
				'getRatingFilterLabel requires intl when isLocalized is true',
			);
		}
		switch (sortType) {
			case EReviewRatingFilter.EqualTo3:
				return intl.getMessage<string>(
					'REVIEWS_SECTION.FILTERING.EQUAL_TO_3',
				);
			case EReviewRatingFilter.GreaterThan4:
				return intl.getMessage<string>(
					'REVIEWS_SECTION.FILTERING.GREATER_THAN_4',
				);
			default:
				return intl.getMessage<string>(
					'REVIEWS_SECTION.FILTERING.LESS_THAN_3',
				);
		}
	}
	switch (sortType) {
		case EReviewRatingFilter.EqualTo3:
			return '3 stars';
		case EReviewRatingFilter.GreaterThan4:
			return '4+ stars';
		default:
			return '<3 stars';
	}
};

export const getSortTypeLabel = (index: number, intl: TIntlAdapter) => {
	const sortType = Object.values(EReviewSortType)[index];
	switch (sortType) {
		case EReviewSortType.MostRecent:
			return intl.getMessage<string>(
				'REVIEWS_SECTION.SORTING.MOST_RECENT',
			);
		case EReviewSortType.MostRelevant:
			return intl.getMessage<string>(
				'REVIEWS_SECTION.SORTING.MOST_RELEVANT',
			);
		default:
			return '';
	}
};

export const fetchFilteredReviews = async ({
	id,
	language = 'en',
	offset = 0,
	reviewRatingFilter = null,
	reviewSortType = EReviewSortType.MostRelevant,
	hasMediaFilter = false,
	state,
}: {
	id: string;
	language: string;
	offset?: number | null;
	reviewRatingFilter?: EReviewRatingFilter | null;
	reviewSortType?: EReviewSortType | null;
	hasMediaFilter?: boolean | null;
	state?: any;
}) => {
	const params = {
		language,
		limit: REVIEWS_PAGINATION_LIMIT,
		...(offset && {
			offset: `${offset}`,
		}),
		...(reviewRatingFilter && {
			'rating-filter': reviewRatingFilter,
		}),
		...(reviewSortType && {
			'sort-type': reviewSortType,
		}),
		...(hasMediaFilter && {
			'media-filter': 'true',
		}),
	};

	const baseURL = getApiCDNBaseUrlV2({ state });

	const url = addQueryParamsToUrl(
		`${baseURL}/api/v6/tour-groups/${id}/reviews/`,
		params,
	);

	const reviewsResponse = await fetch(url, { credentials: 'omit' });

	return await reviewsResponse.json();
};

export const getTopReviews = (allReviews: TReview[], limit = 5) => {
	const filteredReviews = allReviews?.filter(review => {
		// Check if review has rating 4 or 5
		const hasHighRating = review.rating >= 4;

		// Check if content exists and has appropriate length
		const contentLength = review.content?.length || 0;
		const hasAppropriateLength =
			contentLength >= 120 && contentLength <= 600;

		return hasHighRating && hasAppropriateLength;
	});

	// Sort by recency (most recent first)
	const sortedReviews = filteredReviews?.sort((a, b) => {
		// Sort in descending order (most recent first)
		return b.reviewTime - a.reviewTime;
	});

	return sortedReviews?.slice(0, limit);
};

export const getPinnedReviewsConfig = (
	state: any,
	id: string,
	lang?: string,
) => {
	const shouldReadLegacyPinnedReviews = !lang || lang.toLowerCase() === 'en';

	return (
		state?.reviewStore?.pinnedReviewsConfig?.[
			evaluatePinnedReviewStoreKey(id, lang)
		] ??
		(shouldReadLegacyPinnedReviews
			? state?.reviewStore?.pinnedReviewsConfig?.[id]
			: undefined)
	);
};

export const getReviewCardStrings = (intl: TIntlAdapter) => {
	return {
		formatString: intl.formatString,
		MODAL_TITLE: intl.getMessage<string>(
			'REVIEWS_SECTION.REVIEW_CARD_MODAL_TITLE',
		),
		VERIFIED_PARTNER_REVIEW: intl.getMessage<string>(
			'REVIEWS_SECTION.VERIFIED_REVIEW',
		),
		VERIFIED_BOOKING: intl.getMessage<string>(
			'REVIEWS_SECTION.TRUST_VB_TAG',
		),
		PARTNER_VERIFIED_TOOLTIP_TITLE: intl.getMessage<string>(
			'REVIEWS_SECTION.PARTNER_VERIFIED_TOOLTIP_TITLE',
		),
		PARTNER_VERIFIED_TOOLTIP_CONTENT: intl.getMessage<string>(
			'REVIEWS_SECTION.PARTNER_VERIFIED_TOOLTIP_CONTENT',
		),
		X_MORE: intl.getMessage<string>('PARTNER_INFO.X_MORE'),
		READ_MORE: intl.getMessage<string>('READ_MORE'),
		READ_LESS: intl.getMessage<string>('SEE_LESS'),
		REVIEW_LOC: {
			VIEW_ORIGINAL: intl.getMessage<string>('REVIEW_LOC.VIEW_ORIGINAL'),
			VIEW_ORIGINAL_NO_LANG: intl.getMessage<string>(
				'REVIEW_LOC.VIEW_ORIGINAL_NO_LANG',
			),
			TRANSLATE: intl.getMessage<string>('REVIEW_LOC.TRANSLATE'),
			LANGUAGES: {
				EN: intl.getMessage<string>('REVIEW_LOC.LANGUAGES.EN'),
				ES: intl.getMessage<string>('REVIEW_LOC.LANGUAGES.ES'),
				FR: intl.getMessage<string>('REVIEW_LOC.LANGUAGES.FR'),
				IT: intl.getMessage<string>('REVIEW_LOC.LANGUAGES.IT'),
				DE: intl.getMessage<string>('REVIEW_LOC.LANGUAGES.DE'),
				PT: intl.getMessage<string>('REVIEW_LOC.LANGUAGES.PT'),
				NL: intl.getMessage<string>('REVIEW_LOC.LANGUAGES.NL'),
			},
		},
	};
};

export const getCapitalizedReviewerFirstName = (nonCustomerName?: string) => {
	const normalizedName = nonCustomerName?.toLowerCase()?.trim() ?? '';
	// If the name contains "headout" (case-insensitive), treat it as the default reviewer name
	if (normalizedName.includes(HEADOUT_REVIEWER_TAG)) {
		return nonCustomerName;
	}
	// otherwise extract and capitalize the first name.
	return capitalizeFirstLetter(getFirstName(normalizedName));
};
