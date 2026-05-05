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

import { TrackScrollIntoView } from 'Components/common/trackInViewWrapper';

import HeartBlimp from 'Assets/svg/HeartBlimp';

import { createTrackingHandler, trackSectionViews } from 'Utils/analytics';

import { ANALYTICS_EVENTS, COLLECTION_PAGE } from 'Constants/analytics';
import { strings } from 'Constants/strings';

import { collectionReviewsSectionRecipe } from './styles';
import type { TCollectionReviewsSectionProps } from './types';

export const CollectionReviewsSection = ({
	collectionId,
	lang,
	isMobile = false,
}: TCollectionReviewsSectionProps) => {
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
		() => ({
			REVIEWS_SECTION: strings.REVIEWS_SECTION,
			REVIEW_LOC: strings.REVIEW_LOC,
			formatString: strings.formatString,
			X_MORE: strings.ITINERARY.MORE,
			REVIEW_CARD: {
				MODAL_TITLE: strings.REVIEWS_SECTION.REVIEW_CARD_MODAL_TITLE,
				VERIFIED_PARTNER_REVIEW:
					strings.REVIEWS_SECTION.VERIFIED_REVIEW,
				VERIFIED_BOOKING: strings.REVIEWS_SECTION.TRUST_VB_TAG,
				PARTNER_VERIFIED_TOOLTIP_TITLE:
					strings.REVIEWS_SECTION.PARTNER_VERIFIED_TOOLTIP_TITLE,
				PARTNER_VERIFIED_TOOLTIP_CONTENT:
					strings.REVIEWS_SECTION.PARTNER_VERIFIED_TOOLTIP_CONTENT,
				X_MORE: strings.PARTNER_INFO.X_MORE,
				READ_MORE: strings.READ_MORE,
				READ_LESS: strings.SEE_LESS,
				REVIEW_LOC: {
					VIEW_ORIGINAL: strings.REVIEW_LOC.VIEW_ORIGINAL,
					VIEW_ORIGINAL_NO_LANG:
						strings.REVIEW_LOC.VIEW_ORIGINAL_NO_LANG,
					TRANSLATE: strings.REVIEW_LOC.TRANSLATE,
					LANGUAGES: {
						EN: strings.REVIEW_LOC.LANGUAGES.EN,
						ES: strings.REVIEW_LOC.LANGUAGES.ES,
						FR: strings.REVIEW_LOC.LANGUAGES.FR,
						IT: strings.REVIEW_LOC.LANGUAGES.IT,
						DE: strings.REVIEW_LOC.LANGUAGES.DE,
						PT: strings.REVIEW_LOC.LANGUAGES.PT,
						NL: strings.REVIEW_LOC.LANGUAGES.NL,
						RU: strings.REVIEW_LOC.LANGUAGES.RU,
						PL: strings.REVIEW_LOC.LANGUAGES.PL,
					},
				},
			},
		}),
		// eslint-disable-next-line react-hooks/exhaustive-deps
		[lang],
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
					{strings.REVIEWS_SECTION.SECTION_HEADING}
				</Text>
				<HeartBlimp />
			</Box>
		),
		// eslint-disable-next-line react-hooks/exhaustive-deps
		[isMobile, lang],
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
