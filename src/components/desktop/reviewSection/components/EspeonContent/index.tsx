import React, { useMemo } from 'react';

import type { TReviewsSectionLabels } from '@headout/espeon/components/ReviewsSection';
import { VerticalReviewsSection } from '@headout/espeon/components/ReviewsSection';

import { getReviewsSectionLabels } from 'Components/common/reviewSection/intlAdapter';

import { getRatingFilterLabel, getSortTypeLabel } from 'Utils/reviewUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import type { TDisplayConfig, TReviewContentProps } from './types';
import { useEspeonReviews } from './useEspeonReviews';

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
			getRatingFilterLabel={localizedGetRatingFilterLabel}
			getSortTypeLabel={localizedGetSortTypeLabel}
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
