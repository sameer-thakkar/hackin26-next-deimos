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
import { getProduct } from 'Utils/stateUtils';

import { strings } from 'Constants/strings';

import TYPE_LABELS from 'Static/typography/labels';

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

const HopOnHopOffReviewsSection = ({
	showHopOnHopOffRevampExperiment,
	tgid,
	showHoHoExperimentV2,
}: HopOnHopOffReviewsSectionProps) => {
	const { query } = useRouter();
	const product = useSelector(state => getProduct(state, tgid));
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
	);

	if (!(showRatings && topReviews && topReviews.length > 0)) return null;

	const isMobile = !PlatformUtils.isDesktop();

	const ReviewSection = isMobile ? ReviewSectionMobile : ReviewSectionDesktop;

	return (
		<ReviewSectionWrapper
			id='Ratings & Reviews'
			$showHoHoExperimentV2={showHoHoExperimentV2}
		>
			<div className='title'>{strings.PPRS_RATINGS_AND_REVIEWS}</div>
			<Conditional
				if={showRatings && topReviews && topReviews.length > 0}
			>
				<ReviewSection
					product={product}
					params={query}
					userReviews={getReviewsWithImageUrls(
						showHopOnHopOffRevampExperiment
							? allReviews
							: product?.topReviews,
					)}
					reviewCountries={reviewCountries}
					averageRating={averageRating}
					showCount={5}
					compactHeader
					ratingsSplit={ratingsSplit ?? {}}
					ratingsCount={ratingsCount}
					totalReviews={
						showHopOnHopOffRevampExperiment
							? reviewsCount
							: undefined
					}
				/>
			</Conditional>
		</ReviewSectionWrapper>
	);
};

export default HopOnHopOffReviewsSection;
