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
	} = useSelector((state: RootStateOrAny) => {
		const product = getProduct(state, tgid);
		return {
			product,
			allReviews: (getReviewsFromStore(state?.reviewStore, tgid) ||
				product?.topReviews) as TReview[],
			currentLang: getCurrentLanguageCode(state),
			pinnedReviews: getReviewsFromStore(
				state?.reviewStore,
				tgid,
				'pinned',
			),
			pinnedReviewsConfig: getPinnedReviewsConfig(state, `${tgid}`),
		};
	});

	const { reviewsDetails = { averageRating: 0, ratingsCount: 0 } } =
		product || {};
	const { exposeLoadMore = false } = pinnedReviewsConfig ?? {};
	const { averageRating, ratingsCount } = reviewsDetails;
	const topReviews = getTopReviews(allReviews);

	const handleOpenModal = useCallback(() => {
		setIsModalOpen(true);
	}, []);
	const handleCloseModal = useCallback(() => setIsModalOpen(false), []);

	if (!pinnedReviews?.length) return null;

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
						...pickByKeys(strings, ['REVIEWS_SECTION']),
						REVIEW_CARD: {
							MODAL_TITLE:
								strings.REVIEWS_SECTION.REVIEW_CARD_MODAL_TITLE,
							VERIFIED_PARTNER_REVIEW:
								strings.REVIEWS_SECTION.VERIFIED_REVIEW,
							VERIFIED_BOOKING:
								strings.REVIEWS_SECTION.TRUST_VB_TAG,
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
						formatString: strings.formatString,
					}}
					shouldFocusProductCardOnCTAClick={true}
					lang={currentLang}
					onCTAClick={() => {}}
					trackingContext={getPinnedReviewsTrackingContext({
						product,
						isSelectPage: true,
					})}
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
		position: 'relative',
	}),

	leftPaddingContainer: css({
		paddingLeft: '16px',
	}),
};
