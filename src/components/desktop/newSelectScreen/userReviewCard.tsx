import React, { useCallback, useRef, useState } from 'react';
import type { RootStateOrAny } from 'react-redux';
import { useDispatch, useSelector } from 'react-redux';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/router';

import { Box, Icon, Link, Text } from '@headout/eevee';
import type { TSwiperRefActions } from '@headout/espeon/components/common/CustomSwiper';
import StarFilled from '@headout/onix/web/ui/reviews/StarFilled';
import { cx } from '@headout/pixie/css';

import Conditional from 'Components/common/conditional';
import { UserReviewCard } from 'Components/common/hopOnHopOff/contentSections/reviewCards/userReviewCard';
import TravelerMedia from 'Components/common/travelerMediaTiles';
import NavigationButtons from 'Components/desktop/navigationButtons';
import ReviewSection from 'Components/desktop/reviewSection';

import { useSwiperArrows } from 'Hooks/useSwiperArrows';
import {
	getReviewsFromStore,
	getReviewsWithImageUrls,
	getTopReviews,
} from 'Utils/reviewUtils';
import {
	getCurrentLanguageCode,
	getProduct,
	getTravelerMedia,
} from 'Utils/stateUtils';

import { fetchTravelerMediaByTgid } from 'Thunks/travelerMedia';
import type { TReview } from 'ReduxTypes/review';

import { strings } from 'Constants/strings';

import { navigationButtonsContainer, styles } from './styles';

const TRAVELER_MEDIA_LIMIT = 5;

interface UserReviewCardsProps {
	tgid: number;
}

const Swiper = dynamic(() =>
	import(
		/* webpackChunkName: "Swiper" */ '@headout/espeon/components/common/CustomSwiper'
	).then(v => v.Swiper),
);

/**
 * UserReviewCards Component
 *
 * Displays a collection of top user reviews with ratings,
 * traveler media, and a modal for all reviews.
 */
const DwebUserReviewCards: React.FC<UserReviewCardsProps> = ({ tgid }) => {
	// State
	const [isModalOpen, setIsModalOpen] = useState(false);

	// Redux
	const dispatch = useDispatch();
	const product = useSelector(state => getProduct(state, tgid));
	const allReviews = useSelector<RootStateOrAny>(state =>
		getReviewsFromStore(state?.reviewStore, tgid),
	) as TReview[];
	const travelerMediaData = useSelector(state =>
		getTravelerMedia(state, tgid),
	);

	// Derived data
	const { reviewsDetails = { averageRating: 0, ratingsCount: 0 } } =
		product || {};
	const { averageRating, ratingsCount } = reviewsDetails;
	const topReviews = getTopReviews(allReviews);

	const router = useRouter();

	// Handlers
	const handleOpenModal = useCallback(() => setIsModalOpen(true), []);
	const handleCloseModal = useCallback(() => setIsModalOpen(false), []);

	const fetchTravelerMedia = useCallback(
		(id: string | number, offset = 0, limit = TRAVELER_MEDIA_LIMIT) => {
			dispatch(fetchTravelerMediaByTgid({ tgId: id, offset, limit }));
		},
		[dispatch],
	);

	const { showLeftArrow, showRightArrow, onSlideChanged } = useSwiperArrows();

	const mediaCarouselRef = useRef<TSwiperRefActions>(null);

	const query = router.query;

	const { reviewsCount, reviewCountries } = reviewsDetails;

	const currentLanguage = useSelector(state => getCurrentLanguageCode(state));

	if (!topReviews?.length) return null;

	return (
		<>
			<Box
				id='Guest Stories'
				data-tab-name='Guest Stories'
				className={cx(styles.container, 'tab-detail-section')}
			>
				{/* Rating summary */}
				<Box className={styles.ratingHeading}>
					<Icon height={20} width={20} svg={StarFilled} />
					<Text className='heading'>{averageRating}/5</Text>
				</Box>

				<Text className={styles.subtext}>
					{strings.REVIEW_CARDS.LOVED_BY} <span>{ratingsCount}</span>{' '}
					{strings.REVIEW_CARDS.GUESTS_WORLDWIDE}
				</Text>

				{/* Traveler media gallery */}
				{travelerMediaData && (
					<TravelerMedia
						{...travelerMediaData}
						fetchReviews={fetchTravelerMedia}
						lang={currentLanguage}
						tgid={tgid}
						isDesktop={true}
						isOnSelectPage={true}
						slidesToShow={6}
						slidesToScrollBy={6}
					/>
				)}

				{/* Reviews section */}
				<Box className={navigationButtonsContainer}>
					<Text className={styles.subheading}>
						{strings.REVIEW_CARDS.HEAR_FROM_OUR_GUESTS}
					</Text>
					<Box className={styles.navigationContainer}>
						<Link
							as='button'
							size='regular'
							text={strings.REVIEW_CARDS.READ_MORE}
							linkType='grey1'
							heavy={false}
							underline={true}
							onClick={handleOpenModal}
						/>
						<div className='navigation-buttons-container'>
							<NavigationButtons
								showLeftArrow={showLeftArrow}
								showRightArrow={showRightArrow}
								prevSlide={mediaCarouselRef.current?.prevSlide}
								nextSlide={mediaCarouselRef.current?.nextSlide}
								size='small'
							/>
						</div>
					</Box>
				</Box>

				<Swiper
					slidesToScrollBy={2}
					slidesToShow={2}
					onSlideChanged={(params: any) => {
						onSlideChanged(params);
					}}
					isMobile={false}
					swiperRef={mediaCarouselRef}
				>
					{topReviews.map((review, index) => (
						<UserReviewCard
							key={`review-${review.id || review.reviewTime}`}
							review={review}
							rank={index}
							onReadMore={handleOpenModal}
						/>
					))}
				</Swiper>
				<Conditional if={isModalOpen}>
					<ReviewSection
						product={product}
						params={query}
						userReviews={getReviewsWithImageUrls(
							product?.topReviews,
						)}
						reviewCountries={reviewCountries}
						averageRating={averageRating}
						showCount={5}
						collapsed
						compactHeader
						totalReviews={reviewsCount}
						showSortOption={true}
						showPopup={true}
						onlyShowPopup={true}
						handleModalClose={handleCloseModal}
					/>
				</Conditional>
			</Box>
		</>
	);
};

export default DwebUserReviewCards;
