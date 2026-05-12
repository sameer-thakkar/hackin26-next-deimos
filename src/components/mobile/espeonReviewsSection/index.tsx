import React, { useMemo } from 'react';

import type { TReviewsSectionLabels } from '@headout/espeon/components/ReviewsSection';
import { VerticalReviewsSection } from '@headout/espeon/components/ReviewsSection';
import { getSupportedLanguage } from '@headout/espeon/constants/localisation';
import { EReviewSortType } from '@headout/espeon/types';

import { getReviewsSectionLabels } from 'Components/common/reviewSection/intlAdapter';
import { useEspeonReviews } from 'Components/desktop/reviewSection/components/EspeonContent/useEspeonReviews';

import { getRatingFilterLabel, getSortTypeLabel } from 'Utils/reviewUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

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
	const { displayConfig } = reviewsDetails || {};
	const {
		exposeRatings = true,
		exposeLoadMore = true,
		exposeFiltering = true,
		exposeSorting = true,
		exposeCountryBanner = false,
	} = displayConfig || {};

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
	const intl = useIntlAdapter();

	const labels: TReviewsSectionLabels = useMemo(
		() => getReviewsSectionLabels(intl),
		[intl],
	);
	const localizedGetRatingFilterLabel = useMemo(
		() =>
			(index: number, isLocalized = false) =>
				getRatingFilterLabel(index, isLocalized, intl),
		[intl],
	);
	const localizedGetSortTypeLabel = useMemo(
		() => (index: number) => getSortTypeLabel(index, intl),
		[intl],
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
			getRatingFilterLabel={localizedGetRatingFilterLabel}
			getSortTypeLabel={localizedGetSortTypeLabel}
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
