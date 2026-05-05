import { useMemo } from 'react';
import { useSelector } from 'react-redux';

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

import { createTrackingHandler } from 'Utils/analytics';
import {
	getCityCategoryReviews,
	getCityReviews,
	getCitySubCategoryReviews,
	getCollectionReviews,
	getPersonaReviews,
} from 'Utils/stateUtils';

import { ANALYTICS_EVENTS } from 'Constants/analytics';
import { strings } from 'Constants/strings';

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
	const { reviewsData } = useSelector(state => {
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
		() => ({
			REVIEWS_SECTION: strings.REVIEWS_SECTION,
			REVIEW_LOC: strings.REVIEW_LOC,
			// @ts-ignore-next-line. To be fixed by the code owner
			ALL_PHOTOS: strings.REVIEWS_SECTION.ALL_PHOTOS,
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
				<Text
					as='h3'
					textStyle={isMobile ? 'heading.regular' : 'display.xs'}
					color='semantic.text.grey.2'
					className={styles.heading}
				>
					{strings.REVIEWS_SECTION.SECTION_HEADING}
				</Text>
				<HeartBlimp />
			</Box>
		),
		// eslint-disable-next-line react-hooks/exhaustive-deps
		[isMobile],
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
