import { useMemo } from 'react';

import { Box, Text } from '@headout/eevee';
import {
	ReviewCardSkeleton,
	ReviewsSection as EspeonReviewsSection,
} from '@headout/espeon/components/ReviewsSection';
import { getSupportedLanguage } from '@headout/espeon/constants/localisation';
import { applyStylesOverride } from '@headout/espeon/utils/css';
import { toEspeonReview } from '@headout/espeon/utils/reviews';
import { cx } from '@headout/pixie/css';

import { reviewSectionStylesRecipe } from 'Components/common/reviewSection/styles';
import { TrackScrollIntoView } from 'Components/common/trackInViewWrapper';

import HeartBlimp from 'Assets/svg/HeartBlimp';

import { useAppSelector } from 'Hooks/useAppSelector';
import { createTrackingHandler } from 'Utils/analytics';
import {
	getCityCategoryReviews,
	getCityReviews,
	getCitySubCategoryReviews,
	getCollectionReviews,
	getPersonaReviews,
} from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { ANALYTICS_EVENTS } from 'Constants/analytics';

import { getLegacyReviewsSectionStrings } from './intlAdapter';
import type { TReviewSectionProps } from './types';

const ReviewSection = ({
	collectionId,
	lang,
	isMobile = false,
	city,
	persona,
	categoryId,
	subCategoryId,
	loading: loadingProp,
	overrideStyles,
	onScrollIntoView,
}: TReviewSectionProps) => {
	const intl = useIntlAdapter();
	const { reviewsData } = useAppSelector(state => {
		let reviewsData;
		if (collectionId) {
			reviewsData = getCollectionReviews(state, collectionId);
		} else if (persona) {
			reviewsData = getPersonaReviews(state, city!, persona);
		} else if (subCategoryId && city) {
			reviewsData = getCitySubCategoryReviews(state, city, subCategoryId);
		} else if (categoryId && city) {
			reviewsData = getCityCategoryReviews(state, city, categoryId);
		} else {
			reviewsData = getCityReviews(state, city!);
		}
		return { reviewsData };
	});

	const { reviews, isFetching } = reviewsData ?? {};
	const isLoading = loadingProp ?? !!isFetching;

	const styles = reviewSectionStylesRecipe();

	const espeonReviews = useMemo(
		() => (reviews ?? []).map(toEspeonReview),
		[reviews],
	);

	const reviewSectionStrings = useMemo(
		() => getLegacyReviewsSectionStrings(intl),
		[intl],
	);

	const sectionTitle = useMemo(
		() => (
			<Box
				className={cx(
					styles.headingContainer,
					'core-section-header-container',
				)}
			>
				<Text
					as='h3'
					textStyle={isMobile ? 'heading.regular' : 'display.xs'}
					color='semantic.text.grey.2'
					className={styles.heading}
				>
					{reviewSectionStrings.REVIEWS_SECTION.SECTION_HEADING}
				</Text>
				<HeartBlimp />
			</Box>
		),
		[
			isMobile,
			reviewSectionStrings.REVIEWS_SECTION.SECTION_HEADING,
			styles.heading,
			styles.headingContainer,
		],
	);

	if (isLoading) {
		return (
			<TrackScrollIntoView callback={onScrollIntoView}>
				<Box
					className={applyStylesOverride(
						styles.root,
						overrideStyles?.root,
					)}
				>
					{sectionTitle}
					<Box className={styles.skeletonCarousel}>
						{Array.from({ length: 10 }).map((_, index) => (
							<ReviewCardSkeleton
								key={index}
								variant='default'
								isMobile={isMobile}
							/>
						))}
					</Box>
				</Box>
			</TrackScrollIntoView>
		);
	}

	return (
		<TrackScrollIntoView callback={onScrollIntoView}>
			<Box
				className={applyStylesOverride(
					styles.root,
					overrideStyles?.root,
				)}
			>
				<EspeonReviewsSection
					reviews={espeonReviews}
					shouldFocusProductCardOnCTAClick
					isMobile={isMobile}
					showTrustPilotBadge={false}
					sectionTitle={sectionTitle}
					lang={getSupportedLanguage(lang)}
					strings={reviewSectionStrings}
					fullWidthHeading={isMobile}
					consumer='entertainmentPageHO'
					trackingContext={{
						onSlideChange: createTrackingHandler(
							ANALYTICS_EVENTS.REVIEWS_CAROUSEL_SCROLLED,
						),
						onToggleReviewContent: createTrackingHandler(
							ANALYTICS_EVENTS.REVIEW_LOC,
						),
						onImageGallerySlide: createTrackingHandler(
							ANALYTICS_EVENTS.REVIEWS_MEDIA_SCROLLED,
						),
						onImageViewed: createTrackingHandler(
							ANALYTICS_EVENTS.IMAGE_GALLERY.IMAGE_VIEWED,
						),
					}}
				/>
			</Box>
		</TrackScrollIntoView>
	);
};

export default ReviewSection;
