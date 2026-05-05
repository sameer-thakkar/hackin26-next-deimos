import React, { useMemo } from 'react';

import type { TReviewsSectionLabels } from '@headout/espeon/components/ReviewsSection';
import { VerticalReviewsSection } from '@headout/espeon/components/ReviewsSection';
import { getSupportedLanguage } from '@headout/espeon/constants/localisation';
import { EReviewSortType } from '@headout/espeon/types';

import type { TDisplayConfig } from 'Components/desktop/reviewSection/components/EspeonContent/types';
import { useEspeonReviews } from 'Components/desktop/reviewSection/components/EspeonContent/useEspeonReviews';
import { getLabels } from 'Components/desktop/reviewSection/components/EspeonContent/utils';

import { getRatingFilterLabel, getSortTypeLabel } from 'Utils/reviewUtils';

import { strings } from 'Constants/strings';

import type { IEspeonMobileReviewSectionProps } from './types';

const EspeonMobileReviewSection: React.FC<IEspeonMobileReviewSectionProps> = ({
	userReviews = [],
	product,
	currentLanguage = 'en',
	reviewCountries,
	collapsed = false,
	onShowMoreClick,
	initialReviewRatingFilter = null,
	initialReviewSortType = EReviewSortType.MostRelevant,
	initialMediaFilter = false,
	onReviewFilterChange,
	onReviewSortChange,
	onMediaFilterChange,
	reduxState,
	paginationStep = 10,
	shouldAutoFetchOnOpen = false,
}) => {
	const { id, reviewsDetails } = product || {};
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
		language: currentLanguage,
		exposeRatings,
		exposeLoadMore,
		exposeFiltering,
		exposeSorting,
		exposeCountryBanner,
		initialReviewRatingFilter,
		initialReviewSortType,
		initialMediaFilter,
		initialShowCount: paginationStep,
		onReviewFilterChange,
		onReviewSortChange,
		onMediaFilterChange,
		showPopup: true, // Mobile always shows popup
		collapsed,
		onShowAllClick: onShowMoreClick,
		isMobile: true,
		reduxState,
		shouldAutoFetchOnOpen,
	});

	const labels: TReviewsSectionLabels = useMemo(
		() => getLabels(strings),
		[currentLanguage],
	);

	if (!product || !id) {
		return null;
	}

	return (
		<VerticalReviewsSection
			tgid={id}
			reviewsFetcher={reviewsFetcher}
			lang={getSupportedLanguage(currentLanguage)}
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
			data-testid='espeon-mobile-reviews-section'
			initialReviews={userReviews}
		/>
	);
};

export default EspeonMobileReviewSection;
