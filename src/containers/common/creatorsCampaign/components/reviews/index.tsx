import { useMemo } from 'react';

import { Box, Text } from '@headout/eevee';
import {
	ReviewCardSkeleton,
	ReviewsSection as EspeonReviewsSection,
} from '@headout/espeon/components/ReviewsSection';
import { css, cx } from '@headout/pixie/css';

import { useGlobalReviews } from 'Components/common/GlobalReviewSection/hooks/useGlobalReviews';
import { reviewSectionStylesRecipe } from 'Components/common/reviewSection/styles';
import { TrackScrollIntoView } from 'Components/common/trackInViewWrapper';

import { createTrackingHandler } from 'Utils/analytics';

import { ANALYTICS_EVENTS } from 'Constants/analytics';
import { strings } from 'Constants/strings';

const rootMarginOverride = css({
	paddingTop: '0!',
	marginTop: '0!',
	'@media (min-width: 1200px)': {
		minWidth: '[1200px]',
		margin: '[0 auto 62px]',
		paddingTop: '0!',
		marginTop: '0!',
	},
});

export const CreatorsCampaignReviews = () => {
	const { lang, reviewsWithMedia, isLoadingReviews } = useGlobalReviews();

	const styles = reviewSectionStylesRecipe();

	const reviewStrings = useMemo(
		() => ({
			REVIEWS_SECTION: strings.REVIEWS_SECTION,
			REVIEW_LOC: strings.REVIEW_LOC,
			ALL_PHOTOS: strings.REVIEWS_SECTION.ALL_PHOTOS,
			formatString: strings.formatString,
			X_MORE: strings.ITINERARY.MORE,
			REVIEW_CARD: {
				MODAL_TITLE: strings.REVIEWS_SECTION.REVIEW_CARD_MODAL_TITLE,
				VERIFIED_PARTNER_REVIEW:
					strings.REVIEWS_SECTION.VERIFIED_REVIEW,
				VERIFIED_BOOKING: strings.REVIEWS_SECTION.TRUST_VB_TAG,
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

	const sectionTitle = (
		<Box
			className={cx(
				styles.headingContainer,
				'core-section-header-container',
			)}
		>
			<Text
				as='h3'
				textStyle='display.xs'
				color='semantic.text.grey.1'
				className={styles.heading}
			>
				{strings.REVIEWS_SECTION.GLOBAL_SECTION_HEADING}
			</Text>
		</Box>
	);

	if (isLoadingReviews) {
		return (
			<TrackScrollIntoView callback={() => {}}>
				<Box className={cx(styles.root, rootMarginOverride)}>
					{sectionTitle}
					<Box className={styles.skeletonCarousel}>
						{Array.from({ length: 4 }).map((_, index) => (
							<ReviewCardSkeleton
								key={index}
								variant='default'
								isMobile={false}
							/>
						))}
					</Box>
				</Box>
			</TrackScrollIntoView>
		);
	}

	if (!reviewsWithMedia?.length) return null;

	return (
		<TrackScrollIntoView callback={() => {}}>
			<Box className={cx(styles.root, rootMarginOverride)}>
				<EspeonReviewsSection
					reviews={reviewsWithMedia}
					shouldFocusProductCardOnCTAClick
					isMobile={false}
					showTrustPilotBadge={false}
					sectionTitle={sectionTitle}
					lang={lang}
					strings={reviewStrings}
					zIndexForImageGallery={100002}
					fullWidthHeading={false}
					consumer='entertainmentPageHO'
					overrideStyles={{
						carouselRoot: css.raw({ marginTop: '[-10px]' }),
					}}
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
