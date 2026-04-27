import React, { useMemo } from 'react';

import type { TReviewsSectionLabels } from '@headout/espeon/components/ReviewsSection';
import { VerticalReviewsSection } from '@headout/espeon/components/ReviewsSection';

import { getRatingFilterLabel, getSortTypeLabel } from 'Utils/reviewUtils';

import { strings } from 'Constants/strings';

import type { TDisplayConfig, TReviewContentProps } from './types';
import { useEspeonReviews } from './useEspeonReviews';
import { getLabels } from './utils';

const EspeonContent: React.FC<TReviewContentProps> = ({
	collapsed,
	id,
	userReviews,
	initialShowCount,
	reviewCountries,
	product,
	lang,
	showPopup,
	onShowAllClick,
	onReviewFilterChange,
	onReviewSortChange,
	onMediaFilterChange,
	initialMediaFilter,
	initialReviewSortType,
	initialReviewRatingFilter,
	shouldAutoFetchOnOpen,
}) => {
	const { reviewsDetails } = product || {};
	const {
		exposeRatings = true,
		exposeLoadMore = true,
		exposeFiltering = true,
		exposeSorting = true,
		exposeCountryBanner = false,
	}: TDisplayConfig = reviewsDetails?.displayConfig ?? {};

	const {
		reviewsFetcher,
		trackingContext,
		ratingsDisplay,
		aggregatedCountries,
		guestSnapshots,
		modalConfig,
		exposeSorting: hookExposeSorting,
		exposeFiltering: hookExposeFiltering,
		showLoadMore,
		initialSortType,
		initialRatingFilter,
		initialShowOnlyReviewsWithMedia,
		reviewsPerPage,
		isMobile,
	} = useEspeonReviews({
		product,
		id,
		userReviews,
		reviewCountries,
		language: lang,
		exposeRatings,
		exposeLoadMore,
		exposeFiltering,
		exposeSorting,
		exposeCountryBanner,
		initialReviewRatingFilter,
		initialReviewSortType,
		initialMediaFilter,
		initialShowCount,
		onReviewFilterChange,
		onReviewSortChange,
		onMediaFilterChange,
		showPopup,
		collapsed,
		onShowAllClick,
		isMobile: false,
		reduxState: {},
		shouldAutoFetchOnOpen,
	});

	const labels: TReviewsSectionLabels = useMemo(() => getLabels(strings), []);

	if (!product || !id) {
		return null;
	}

	return (
		<VerticalReviewsSection
			tgid={id}
			initialReviews={userReviews}
			reviewsFetcher={reviewsFetcher}
			lang={lang as any}
			strings={labels}
			trackingContext={trackingContext}
			ratingsDisplay={ratingsDisplay}
			aggregatedCountries={aggregatedCountries}
			guestSnapshots={guestSnapshots}
			exposeSorting={hookExposeSorting}
			exposeFiltering={hookExposeFiltering}
			showLoadMore={showLoadMore}
			getRatingFilterLabel={getRatingFilterLabel}
			getSortTypeLabel={getSortTypeLabel}
			isMobile={isMobile}
			reviewsPerPage={reviewsPerPage}
			initialSortType={initialSortType}
			initialRatingFilter={initialRatingFilter}
			initialShowOnlyReviewsWithMedia={initialShowOnlyReviewsWithMedia}
			modalConfig={modalConfig}
			data-testid='espeon-reviews-content'
		/>
	);
};

export default EspeonContent;
