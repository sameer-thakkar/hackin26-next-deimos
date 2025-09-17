import { useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';

import { Text } from '@headout/eevee';
import { ReviewsSection as EspeonReviewsSection } from '@headout/espeon/components/ReviewsSection';

import { reviewSectionStylesRecipe } from 'Components/common/reviewSection/styles';

import HeartBlimp from 'Assets/svg/HeartBlimp';

import useOnScreen from 'Hooks/useOnScreen';
import { createTrackingHandler, trackEvent } from 'Utils/analytics';
import {
	getCityCategoryReviews,
	getCityReviews,
	getCitySubCategoryReviews,
	getCollectionReviews,
	getPersonaReviews,
} from 'Utils/stateUtils';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	COLLECTION_PAGE,
} from 'Constants/analytics';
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
}: TReviewSectionProps) => {
	const router = useRouter();
	const containerRef = useRef<HTMLDivElement | null>(null);
	const isFirstView = useOnScreen({
		ref: containerRef,
		disconnectAfterOneIntersection: true,
	});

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

	const { reviews } = reviewsData ?? {};

	const handleReviewCardCTAClick = ({ tgid }: { tgid: string }) => {
		router.push(`/tour/${tgid}`);
	};

	useEffect(() => {
		if (!isFirstView) return;

		trackEvent({
			eventName: ANALYTICS_EVENTS.COLLECTION_PAGE_SECTION_VIEWED,
			[ANALYTICS_PROPERTIES.SECTION]: COLLECTION_PAGE.REVIEWS,
		});
	}, [isFirstView]);

	const styles = reviewSectionStylesRecipe();

	return (
		<div className={styles.root}>
			<EspeonReviewsSection
				reviews={reviews}
				shouldFocusProductCardOnCTAClick
				isMobile={isMobile}
				showTrustPilotBadge={false}
				sectionTitle={
					<div className={styles.headingContainer}>
						<Text
							as='h3'
							textStyle={
								isMobile ? 'heading.regular' : 'display.xs'
							}
							color='semantic.text.grey.2'
							className={styles.heading}
						>
							{strings.REVIEWS_SECTION.SECTION_HEADING}
						</Text>
						<HeartBlimp />
					</div>
				}
				lang={lang}
				strings={{
					REVIEWS_SECTION: strings.REVIEWS_SECTION,
					REVIEW_LOC: strings.REVIEW_LOC,
					// @ts-ignore-next-line. To be fixed by the code owner
					ALL_PHOTOS: strings.REVIEWS_SECTION.ALL_PHOTOS,
					formatString: strings.formatString,
					X_MORE: strings.ITINERARY.MORE,
					REVIEW_CARD: {
						MODAL_TITLE:
							strings.REVIEWS_SECTION.REVIEW_CARD_MODAL_TITLE,
						VERIFIED_PARTNER_REVIEW:
							strings.REVIEWS_SECTION.VERIFIED_REVIEW,
						VERIFIED_BOOKING: strings.REVIEWS_SECTION.TRUST_VB_TAG,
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
				}}
				onCTAClick={handleReviewCardCTAClick}
				zIndexForImageGallery={100002} // to keep above header
				fullWidthHeading={isMobile}
				consumer='entertainmentPageHO'
				trackingContext={{
					onReviewSectionView: createTrackingHandler(
						ANALYTICS_EVENTS.COLLECTION_PAGE_SECTION_VIEWED,
						{
							[ANALYTICS_PROPERTIES.SECTION]:
								COLLECTION_PAGE.REVIEWS,
						},
					),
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
		</div>
	);
};

export default ReviewSection;
