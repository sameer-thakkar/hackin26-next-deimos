import { useCallback, useMemo } from 'react';

import type { TVerticalReviewsSectionProps } from '@headout/espeon/components/ReviewsSection';
import { EReviewSortType } from '@headout/espeon/types';

import { useAppSelector } from 'Hooks/useAppSelector';
import { fetchFilteredReviews } from 'Utils/reviewUtils';
import { getTravelerMedia } from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import type { IUseEspeonReviewsProps } from './types';
import {
	createAggregatedCountries,
	createGuestSnapshots,
	createModalConfig,
	createRatingsDisplay,
	createTrackingContext,
} from './utils';

export const useEspeonReviews = ({
	product,
	id,
	userReviews,
	reviewCountries,
	language,
	exposeRatings = true,
	exposeLoadMore = true,
	exposeFiltering = true,
	exposeSorting = true,
	exposeCountryBanner = false,
	initialReviewRatingFilter = null,
	initialReviewSortType = EReviewSortType.MostRelevant,
	initialMediaFilter = false,
	initialShowCount = 5,
	onReviewFilterChange,
	onReviewSortChange,
	onMediaFilterChange,
	showPopup,
	collapsed = false,
	onShowAllClick,
	isMobile = false,
	reduxState = {},
	shouldAutoFetchOnOpen = false,
}: IUseEspeonReviewsProps) => {
	const intl = useIntlAdapter();
	const { reviewsDetails } = product ?? {};
	const { ratingsCount, ratingsSplit, averageRating } = reviewsDetails ?? {};

	const travelerMediaData = useAppSelector(state =>
		getTravelerMedia(state, Number(id)),
	);

	// Create reviews fetcher function
	const reviewsFetcher: TVerticalReviewsSectionProps['reviewsFetcher'] =
		useCallback(
			async ({
				tgid,
				language,
				sortType,
				ratingFilter,
				mediaFilter,
				offset,
			}) => {
				try {
					// If we have initial reviews and this is the first fetch (offset 0), return them
					if (
						offset === 0 &&
						userReviews &&
						userReviews.length > 0 &&
						sortType === EReviewSortType.MostRelevant &&
						ratingFilter === null &&
						!mediaFilter
					) {
						return {
							reviews: userReviews,
							hasMore: userReviews.length < (ratingsCount || 0),
							totalCount: userReviews.length,
						};
					}

					const reviewsData = await fetchFilteredReviews({
						id: tgid,
						language,
						offset,
						reviewRatingFilter: ratingFilter,
						reviewSortType: sortType,
						hasMediaFilter: mediaFilter,
						state: reduxState,
					});

					const {
						result: {
							reviews: {
								items = [],
								nextOffset = null,
								total = 0,
							} = {},
						} = {},
					} = reviewsData ?? {};

					return {
						reviews: items || [],
						hasMore: nextOffset !== null,
						totalCount: total,
					};
				} catch (error) {
					return {
						reviews: [],
						hasMore: false,
						totalCount: 0,
					};
				}
			},
			[userReviews, ratingsCount, reduxState],
		);

	// Create tracking context
	const trackingContext = useMemo(
		() =>
			createTrackingContext({
				product,
				onReviewFilterChange,
				onMediaFilterChange,
				onReviewSortChange,
			}),
		[
			product,
			onReviewFilterChange,
			onMediaFilterChange,
			onReviewSortChange,
		],
	);

	// Create ratings display data
	const ratingsDisplay = useMemo(
		() =>
			createRatingsDisplay({
				exposeRatings,
				ratingsCount,
				averageRating,
				ratingsSplit,
			}),
		[exposeRatings, ratingsCount, averageRating, ratingsSplit],
	);

	// Create aggregated countries data
	const aggregatedCountries = useMemo(
		() =>
			createAggregatedCountries({ reviewCountries, exposeCountryBanner }),
		[reviewCountries, exposeCountryBanner],
	);

	// Create guest snapshots data
	const guestSnapshots = useMemo(
		() =>
			createGuestSnapshots({
				id,
				language,
				travelerMediaData,
				intl,
				isMobile,
			}),
		[intl, travelerMediaData, language, id, isMobile],
	);

	// Create modal configuration
	const modalConfig = useMemo(
		() =>
			createModalConfig({
				showPopup,
				collapsed,
				onShowAllClick,
				shouldAutoFetchOnOpen,
			}),
		[showPopup, collapsed, onShowAllClick, shouldAutoFetchOnOpen],
	);

	// Return all the computed values and configuration
	return {
		reviewsFetcher,
		trackingContext,
		ratingsDisplay,
		aggregatedCountries,
		guestSnapshots,
		modalConfig,
		// Display configuration
		exposeSorting,
		exposeFiltering,
		showLoadMore: exposeLoadMore,
		// Initial values
		initialSortType: initialReviewSortType,
		initialRatingFilter: initialReviewRatingFilter,
		initialShowOnlyReviewsWithMedia: initialMediaFilter,
		reviewsPerPage: initialShowCount,
		// Platform specific
		isMobile,
	};
};
