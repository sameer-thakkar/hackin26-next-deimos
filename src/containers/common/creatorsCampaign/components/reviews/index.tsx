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
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { ANALYTICS_EVENTS } from 'Constants/analytics';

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
	const intl = useIntlAdapter();
	const { lang, reviewsWithMedia, isLoadingReviews } = useGlobalReviews();

	const styles = reviewSectionStylesRecipe();

	const reviewStrings = useMemo(
		() => ({
			REVIEWS_SECTION:
				intl.getMessage<Record<string, string>>('REVIEWS_SECTION'),
			REVIEW_LOC: intl.getMessage<Record<string, string>>('REVIEW_LOC'),
			ALL_PHOTOS: intl.t('REVIEWS_SECTION.ALL_PHOTOS'),
			formatString: intl.formatString,
			X_MORE: intl.getTemplate('ITINERARY.MORE'),
			REVIEW_CARD: {
				MODAL_TITLE: intl.t('REVIEWS_SECTION.REVIEW_CARD_MODAL_TITLE'),
				VERIFIED_PARTNER_REVIEW: intl.t(
					'REVIEWS_SECTION.VERIFIED_REVIEW',
				),
				VERIFIED_BOOKING: intl.t('REVIEWS_SECTION.TRUST_VB_TAG'),
				PARTNER_VERIFIED_TOOLTIP_CONTENT: intl.t(
					'REVIEWS_SECTION.PARTNER_VERIFIED_TOOLTIP_CONTENT',
				),
				X_MORE: intl.getTemplate('PARTNER_INFO.X_MORE'),
				READ_MORE: intl.t('READ_MORE'),
				READ_LESS: intl.t('SEE_LESS'),
				REVIEW_LOC: {
					VIEW_ORIGINAL: intl.getTemplate('REVIEW_LOC.VIEW_ORIGINAL'),
					VIEW_ORIGINAL_NO_LANG: intl.t(
						'REVIEW_LOC.VIEW_ORIGINAL_NO_LANG',
					),
					TRANSLATE: intl.getTemplate('REVIEW_LOC.TRANSLATE'),
					LANGUAGES: intl.getMessage<Record<string, string>>(
						'REVIEW_LOC.LANGUAGES',
					),
				},
			},
		}),
		// eslint-disable-next-line react-hooks/exhaustive-deps
		[lang, intl],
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
				{intl.t('REVIEWS_SECTION.GLOBAL_SECTION_HEADING')}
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
