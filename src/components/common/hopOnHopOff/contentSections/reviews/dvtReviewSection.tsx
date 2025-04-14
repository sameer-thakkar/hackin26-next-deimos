import { useState } from 'react';
import type { RootStateOrAny } from 'react-redux';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import Conditional from 'Components/common/conditional';
import { RatingsAverage } from 'Components/common/ratingsStarsAndAverage';
import ReviewSectionDesktop from 'Components/desktop/reviewSection';
import ReviewSectionMobile from 'Components/mobile/reviewSection';

import PlatformUtils from 'Utils/platformUtils';
import {
	getReviewsFromStore,
	getReviewsWithImageUrls,
} from 'Utils/reviewUtils';
import { getCurrentLanguageCode, getProduct } from 'Utils/stateUtils';

import type { TReview } from 'ReduxTypes/review';

import { strings } from 'Constants/strings';

import TYPE_LABELS from 'Static/typography/labels';

import { AllReviewsModal } from './allReviewsModal';

const ReviewSectionWrapper = styled.div<{ $showHoHoExperimentV2?: boolean }>`
	.title {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)};
	}

	.review-banner {
		z-index: 0;
	}

	@media (max-width: 768px) {
		padding-bottom: 80px;
		.title {
			${({ $showHoHoExperimentV2 }) =>
				$showHoHoExperimentV2
					? `
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		`
					: `
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
		`}
		}

		${RatingsAverage} {
			font-weight: 400 !important;
		}
	}
`;

interface HopOnHopOffReviewsSectionProps {
	showHopOnHopOffRevampExperiment?: boolean;
	tgid: number;
	showHoHoExperimentV2?: boolean;
}

export const DvtReviewsSection = ({
	showHopOnHopOffRevampExperiment,
	tgid,
	showHoHoExperimentV2,
}: HopOnHopOffReviewsSectionProps) => {
	const { query } = useRouter();
	const product = useSelector(state => getProduct(state, tgid));
	const [shouldShowAllReviewsOverlay, setShouldShowAllReviewsOverlay] =
		useState(false);
	const currentLanguage = useSelector(state => getCurrentLanguageCode(state));
	const { reviewsDetails, topReviews } = product;
	const {
		averageRating,
		reviewsCount,
		showRatings,
		reviewCountries,
		ratingsSplit,
		ratingsCount,
	} = reviewsDetails;

	const allReviews = useSelector<RootStateOrAny>(state =>
		getReviewsFromStore(state?.reviewStore, tgid),
	) as TReview[];

	const isMobile = !PlatformUtils.isDesktop();

	if (!(showRatings && topReviews && topReviews.length > 0)) return null;

	const onShowAllReviews = () => {
		setShouldShowAllReviewsOverlay(true);
	};

	const closeAllReviewsOverlay = () => {
		setShouldShowAllReviewsOverlay(false);
	};

	const ReviewSection = isMobile ? ReviewSectionMobile : ReviewSectionDesktop;
	const allReviewsOfUsers = getReviewsWithImageUrls(allReviews);

	const renderReviewSection = () => {
		if (showHopOnHopOffRevampExperiment) {
			return (
				<ReviewSection
					product={product}
					trackReviewsClicks={true}
					params={query}
					userReviews={allReviewsOfUsers}
					reviewCountries={reviewCountries}
					averageRating={averageRating}
					showCount={5}
					compactHeader
					ratingsSplit={ratingsSplit ?? {}}
					ratingsCount={ratingsCount}
					totalReviews={reviewsCount}
				/>
			);
		}

		return (
			<ReviewSection
				onShowMoreClick={onShowAllReviews}
				product={product}
				collapsed
				reviewsCount={reviewsCount}
				trackShowMoreReviewsClicks={true}
				params={query}
				userReviews={getReviewsWithImageUrls(product?.topReviews)}
				reviewCountries={reviewCountries}
				averageRating={averageRating}
				showCount={5}
				compactHeader
				ratingsSplit={ratingsSplit ?? {}}
				ratingsCount={ratingsCount}
				currentLanguage={currentLanguage}
				hideUserMedia={true}
			/>
		);
	};

	return (
		<>
			<ReviewSectionWrapper
				id='Ratings & Reviews'
				data-tab-name={strings.PPRS_RATINGS_AND_REVIEWS}
				className='tab-detail-section'
				$showHoHoExperimentV2={showHoHoExperimentV2}
			>
				<AllReviewsModal
					product={product}
					allReviews={allReviews}
					open={shouldShowAllReviewsOverlay}
					setOpen={closeAllReviewsOverlay}
					primaryReviews={topReviews}
				/>
				<div className='title'>{strings.PPRS_RATINGS_AND_REVIEWS}</div>
				<Conditional
					if={showRatings && topReviews && topReviews.length > 0}
				>
					{renderReviewSection()}
				</Conditional>
			</ReviewSectionWrapper>
		</>
	);
};
