import { useMemo } from 'react';

import { Box, Text } from '@headout/eevee';
import {
	ReviewCardSkeleton,
	ReviewsSection as EspeonReviewsSection,
} from '@headout/espeon/components/ReviewsSection';
import { getSupportedLanguage } from '@headout/espeon/constants/localisation';
import { toEspeonReview } from '@headout/espeon/utils/reviews';
import { cx } from '@headout/pixie/css';

import { useCollectionReviews } from 'Containers/common/collectionsPage/hooks/useCollectionReviews';

import { getLegacyReviewsSectionStrings } from 'Components/common/reviewSection/intlAdapter';
import { TrackScrollIntoView } from 'Components/common/trackInViewWrapper';

import HeartBlimp from 'Assets/svg/HeartBlimp';

import { createTrackingHandler, trackSectionViews } from 'Utils/analytics';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { ANALYTICS_EVENTS, COLLECTION_PAGE } from 'Constants/analytics';

import { collectionReviewsSectionRecipe } from './styles';
import type { TCollectionReviewsSectionProps } from './types';

export const CollectionReviewsSection = ({
	collectionId,
	lang,
	isMobile = false,
}: TCollectionReviewsSectionProps) => {
	const intl = useIntlAdapter();
	const { reviews, loading, error } = useCollectionReviews(collectionId);

	const styles = collectionReviewsSectionRecipe();

	const espeonReviews = useMemo(() => reviews.map(toEspeonReview), [reviews]);

	const trackReviewsView = useMemo(
		() =>
			trackSectionViews(
				ANALYTICS_EVENTS.COLLECTION_PAGE_SECTION_VIEWED,
				COLLECTION_PAGE.REVIEWS,
			),
		[],
	);

	const trackingContext = useMemo(
		() => ({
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
		}),
		[],
	);

	const memoizedStrings = useMemo(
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
				<Text as='h3' className={styles.heading}>
					{memoizedStrings.REVIEWS_SECTION.SECTION_HEADING}
				</Text>
				<HeartBlimp />
			</Box>
		),
		[
			memoizedStrings.REVIEWS_SECTION.SECTION_HEADING,
			styles.heading,
			styles.headingContainer,
		],
	);

	if (loading) {
		return (
			<TrackScrollIntoView callback={trackReviewsView}>
				<Box as='section' className={styles.root}>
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

	if (error) return null;

	return (
		<TrackScrollIntoView callback={trackReviewsView}>
			<Box as='section' className={styles.root}>
				<EspeonReviewsSection
					reviews={espeonReviews}
					shouldFocusProductCardOnCTAClick
					isMobile={isMobile}
					showTrustPilotBadge={false}
					sectionTitle={sectionTitle}
					lang={getSupportedLanguage(lang)}
					strings={memoizedStrings}
					fullWidthHeading={isMobile}
					consumer='entertainmentPageHO'
					trackingContext={trackingContext}
				/>
			</Box>
		</TrackScrollIntoView>
	);
};
