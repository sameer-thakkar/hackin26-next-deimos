import { useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';

import { Text } from '@headout/eevee';
import { ReviewsSection as EspeonReviewsSection } from '@headout/espeon/components/ReviewsSection';

import { reviewSectionStylesRecipe } from 'Containers/common/entertainmentCollectionPage/components/reviewSection/styles';

import HeartBlimp from 'Assets/svg/HeartBlimp';

import useOnScreen from 'Hooks/useOnScreen';
import { trackEvent } from 'Utils/analytics';
import { getCollectionReviews } from 'Utils/stateUtils';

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
}: TReviewSectionProps) => {
	const router = useRouter();
	const containerRef = useRef<HTMLDivElement | null>(null);
	const isFirstView = useOnScreen({
		ref: containerRef,
		disconnectAfterOneIntersection: true,
	});

	const reviewsData = useSelector(state =>
		getCollectionReviews(state, collectionId),
	);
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
				shouldFocusProductCardOnCTAClick={false}
				isMobile={isMobile}
				showTrustPilotBadge={false}
				sectionTitle={
					<div className={styles.headingContainer}>
						<Text
							as='h3'
							textStyle={
								isMobile
									? 'Semantics/Heading/Regular'
									: 'Semantics/Display/XS'
							}
							color='semantic.text.grey.2'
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
					ALL_PHOTOS: strings.REVIEWS_SECTION.ALL_PHOTOS,
					formatString: strings.formatString,
					X_MORE: strings.ITINERARY.MORE,
				}}
				onCTAClick={handleReviewCardCTAClick}
				zIndexForImageGallery={100002} // to keep above header
				fullWidthHeading={isMobile}
				consumer='entertainmentPageHO'
			/>
		</div>
	);
};

export default ReviewSection;
