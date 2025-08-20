import React, { useCallback, useState } from 'react';
import type { RootStateOrAny } from 'react-redux';
import { useSelector } from 'react-redux';

import { Box } from '@headout/eevee';
import { PinnedReviewsSection } from '@headout/espeon/components/ReviewsSection';
import { css, cx } from '@headout/pixie/css';

import { getPinnedReviewsTrackingContext } from 'Utils/analytics';
import { pickByKeys } from 'Utils/object';
import {
	getPinnedReviewsConfig,
	getReviewsFromStore,
	getTopReviews,
} from 'Utils/reviewUtils';
import { getCurrentLanguageCode, getProduct } from 'Utils/stateUtils';

import type { TReview } from 'ReduxTypes/review';

import { strings } from 'Constants/strings';

import { AllReviewsModal } from '../reviews/allReviewsModal';

interface UserReviewCardsProps {
	tgid: number;
}

/**
 * UserReviewCards Component
 *
 * Displays a collection of top user reviews with ratings,
 * traveler media, and a modal for all reviews.
 */
export const UserReviewCards: React.FC<UserReviewCardsProps> = ({ tgid }) => {
	const [isModalOpen, setIsModalOpen] = useState(false);
	const {
		product,
		allReviews,
		currentLang,
		pinnedReviews,
		pinnedReviewsConfig,
	} = useSelector((state: RootStateOrAny) => ({
		product: getProduct(state, tgid),
		allReviews: getReviewsFromStore(state?.reviewStore, tgid) as TReview[],
		currentLang: getCurrentLanguageCode(state),
		pinnedReviews: getReviewsFromStore(state?.reviewStore, tgid, 'pinned'),
		pinnedReviewsConfig: getPinnedReviewsConfig(state, `${tgid}`),
	}));

	const { reviewsDetails = { averageRating: 0, ratingsCount: 0 } } =
		product || {};
	const { exposeLoadMore = false } = pinnedReviewsConfig ?? {};
	const { averageRating, ratingsCount } = reviewsDetails;
	const topReviews = getTopReviews(allReviews);

	const handleOpenModal = useCallback(() => {
		setIsModalOpen(true);
	}, []);
	const handleCloseModal = useCallback(() => setIsModalOpen(false), []);

	if (!topReviews?.length) return null;

	return (
		<>
			<Box
				id='Guest Stories'
				data-tab-name={strings.HOHO.CONTENT_TABS.Guest_Stories}
				className={cx(styles.container, 'tab-detail-section')}
			>
				<PinnedReviewsSection
					reviews={pinnedReviews || []}
					isMobile={true}
					strings={{
						...pickByKeys(strings, [
							'REVIEWS_SECTION',
							'REVIEW_LOC',
							'ALL_PHOTOS',
						]),
						...{
							X_MORE: strings.ITINERARY.MORE,
							READ_MORE: strings.READ_MORE,
						},
						formatString: strings.formatString,
					}}
					shouldFocusProductCardOnCTAClick={true}
					lang={currentLang}
					onCTAClick={() => {}}
					trackingContext={getPinnedReviewsTrackingContext(product)}
					rating={averageRating}
					ratingsCount={ratingsCount}
					{...(exposeLoadMore && {
						onSeeMoreClick: handleOpenModal,
					})}
				/>
			</Box>

			<AllReviewsModal
				product={product}
				allReviews={allReviews}
				open={isModalOpen}
				setOpen={handleCloseModal}
				primaryReviews={topReviews}
			/>
		</>
	);
};

const styles = {
	container: css({
		paddingTop: 'space.16',
		paddingLeft: 'space.16',
		paddingRight: 'space.16',
		paddingBottom: 'space.32',
		position: 'relative',
		marginBottom: 'space.32',
	}),

	leftPaddingContainer: css({
		paddingLeft: '16px',
	}),
};
