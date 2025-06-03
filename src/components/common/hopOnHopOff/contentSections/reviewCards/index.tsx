import React, { useCallback, useState } from 'react';
import type { RootStateOrAny } from 'react-redux';
import { useDispatch, useSelector } from 'react-redux';

import { Box, Button, Icon, Text } from '@headout/eevee';
import StarFilled from '@headout/onix/web/ui/reviews/StarFilled';
import { css, cx } from '@headout/pixie/css';

import TravelerMedia from 'Components/common/travelerMediaTiles';

import { ReviewsBanner } from 'Assets/svg/ReviewsBanner';

import { trackEvent } from 'Utils/analytics';
import { getLocalizedCount } from 'Utils/localizationUtils';
import { getReviewsFromStore, getTopReviews } from 'Utils/reviewUtils';
import {
	getCurrentLanguageCode,
	getProduct,
	getTravelerMedia,
} from 'Utils/stateUtils';

import { fetchTravelerMediaByTgid } from 'Thunks/travelerMedia';
import type { TReview } from 'ReduxTypes/review';

import { SELECT_PAGE } from 'Constants/analytics';
import { strings } from 'Constants/strings';

import { AllReviewsModal } from '../reviews/allReviewsModal';

import { UserReviewCard } from './userReviewCard';

const TRAVELER_MEDIA_LIMIT = 5;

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

	const dispatch = useDispatch();
	const { product, allReviews, travelerMediaData, currentLang } = useSelector(
		(state: RootStateOrAny) => ({
			product: getProduct(state, tgid),
			allReviews: getReviewsFromStore(
				state?.reviewStore,
				tgid,
			) as TReview[],
			travelerMediaData: getTravelerMedia(state, tgid),
			currentLang: getCurrentLanguageCode(state),
		}),
	);

	const { reviewsDetails = { averageRating: 0, ratingsCount: 0 } } =
		product || {};
	const { averageRating, ratingsCount } = reviewsDetails;
	const topReviews = getTopReviews(allReviews);

	const handleOpenModal = useCallback(() => {
		setIsModalOpen(true);
	}, []);
	const handleCloseModal = useCallback(() => setIsModalOpen(false), []);

	const fetchTravelerMedia = useCallback(
		(id: string | number, offset = 0, limit = TRAVELER_MEDIA_LIMIT) => {
			dispatch(fetchTravelerMediaByTgid({ tgId: id, offset, limit }));
		},
		[dispatch],
	);

	if (!topReviews?.length) return null;

	return (
		<>
			<Box
				id='Guest Stories'
				data-tab-name='Guest Stories'
				className={cx(styles.container, 'tab-detail-section')}
			>
				<Box className={styles.leftPaddingContainer}>
					<Box className='banner-image'>
						<ReviewsBanner />
					</Box>

					{/* Rating summary */}
					<Box className={styles.ratingHeading}>
						<Icon height={16} width={16} svg={StarFilled} />
						<Text className='heading'>{averageRating}/5</Text>
					</Box>
					<Text className={styles.subtext}>
						{strings.REVIEW_CARDS.LOVED_BY}{' '}
						<span>
							{getLocalizedCount(ratingsCount, currentLang)}
						</span>{' '}
						{strings.REVIEW_CARDS.GUESTS_WORLDWIDE}
					</Text>

					<Text
						className={cx(styles.subheading, styles.disablePadding)}
					>
						{strings.REVIEW_CARDS.GUEST_SNAPSHOTS}
					</Text>

					{/* Traveler media gallery */}
					{travelerMediaData && (
						<TravelerMedia
							{...travelerMediaData}
							fetchReviews={fetchTravelerMedia}
							lang={currentLang}
							tgid={tgid}
							isOnSelectPage={true}
						/>
					)}
				</Box>

				{/* Reviews section */}
				<Text className={styles.subheading}>
					{strings.REVIEW_CARDS.HEAR_FROM_OUR_GUESTS}
				</Text>
				<Box className={styles.reviewCardContainer}>
					{topReviews.map((review, rank) => (
						<UserReviewCard
							key={`review-${review.id || review.reviewTime}`}
							review={review}
							rank={rank + 1}
							onReadMore={handleOpenModal}
						/>
					))}
				</Box>

				<Box className={styles.buttonContainer}>
					<Button
						as='button'
						btnType='black'
						onClick={() => {
							trackEvent({
								eventName: SELECT_PAGE.SELECT_PAGE_CTA_CLICKED,
								Label: 'Pinned review read more',
							});
							handleOpenModal();
						}}
						primaryText={strings.REVIEW_CARDS.READ_MORE}
						width='100%'
						size='medium'
						variant='tertiary'
					/>
				</Box>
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
		paddingBottom: 'space.32',
		position: 'relative',
		marginBottom: 'space.32',
		background:
			'linear-gradient(180deg, rgba(255, 242, 248, 0.5) 0%, rgba(255, 242, 248, 0) 100%)',

		'& .banner-image': {
			position: 'absolute',
			top: '0',
			right: '0',
		},

		'&::after': {
			content: '""',
			position: 'absolute',
			bottom: '0',
			left: '50%',
			transform: 'translateX(-50%)',
			width: 'calc(100% - 32px)',
			height: '1px',
			background: 'token(colors.semantic.dividers.dark)',
		},
	}),

	leftPaddingContainer: css({
		paddingLeft: '16px',
	}),

	ratingHeading: css({
		display: 'flex',
		alignItems: 'center',
		gap: 'space.4',
		color: 'semantic.text.candy',
		'& .heading': {
			textStyle: 'Semantics/Heading/Medium',
		},
	}),

	subtext: css({
		textStyle: 'Semantics/UI Label/Regular',
		marginTop: 'space.4',

		'& span': {
			textStyle: 'Semantics/UI Label/Regular (Heavy)',
		},
	}),

	subheading: css({
		textStyle: 'Semantics/Heading/Small',
		paddingLeft: 'space.16',
		marginTop: 'space.20',
	}),

	reviewCardContainer: css({
		display: 'flex',
		alignItems: 'center',
		width: '100%',
		overflowX: 'auto',
		gap: 'space.12',
		padding: 'space.16',
		paddingTop: 'space.12',
		scrollbarWidth: 'none',
		// @ts-expect-error
		msOverflowStyle: 'none',
		'&::-webkit-scrollbar': {
			display: 'none',
		},
		'-webkit-overflow-scrolling': 'touch',
	}),

	buttonContainer: css({
		paddingRight: 'space.16',
		paddingLeft: 'space.16',
	}),

	disablePadding: css({
		paddingLeft: '0',
		marginBottom: 'space.16',
		marginTop: 'space.20',
	}),
};
