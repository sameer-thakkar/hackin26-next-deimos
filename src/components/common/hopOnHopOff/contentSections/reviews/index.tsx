import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import { RatingsAverage } from 'Components/common/ratingsStarsAndAverage';
import ReviewSectionDesktop from 'Components/desktop/reviewSection';
import ReviewSectionMobile from 'Components/mobile/reviewSection';

import PlatformUtils from 'Utils/platformUtils';
import { getReviewsWithImageUrls } from 'Utils/reviewUtils';
import { getProduct } from 'Utils/stateUtils';

import { strings } from 'Constants/strings';

import TYPE_LABELS from 'Static/typography/labels';

const ReviewSectionWrapper = styled.div`
	.title {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		margin-bottom: 16px;
	}

	.review-banner {
		z-index: 0;
	}

	@media (max-width: 768px) {
		padding-bottom: 80px;
		.title {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)}
		}

		${RatingsAverage} {
			font-weight: 400 !important;
		}
	}
`;

interface HopOnHopOffReviewsSectionProps {
	tgid: number;
}

const HopOnHopOffReviewsSection = ({
	tgid,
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
	} = reviewsDetails;

	const isMobile = !PlatformUtils.isDesktop();

	if (!(showRatings && topReviews && topReviews.length > 0)) return null;

	const ReviewSection = isMobile ? ReviewSectionMobile : ReviewSectionDesktop;

	return (
		<>
			<ReviewSectionWrapper
				id='Ratings & Reviews'
				data-tab-name={strings.PPRS_RATINGS_AND_REVIEWS}
				className='tab-detail-section'
			>
				<div className='title'>{strings.PPRS_RATINGS_AND_REVIEWS}</div>
				<ReviewSection
					product={product}
					params={query}
					userReviews={getReviewsWithImageUrls(product?.topReviews)}
					reviewCountries={reviewCountries}
					averageRating={averageRating}
					showCount={5}
					collapsed={!isMobile}
					compactHeader
					totalReviews={reviewsCount}
					showSortOption={true}
					ratingsSplit={ratingsSplit}
					topReviews={topReviews}
				/>
			</ReviewSectionWrapper>
		</>
	);
};

export default HopOnHopOffReviewsSection;
