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
import { getReviewsWithImageUrls } from 'Utils/reviewUtils';
import { getProduct } from 'Utils/stateUtils';

import { strings } from 'Constants/strings';

import TYPE_LABELS from 'Static/typography/labels';

const ReviewSectionWrapper = styled.div`
	.title {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)};
	}

	.review-banner {
		z-index: 0;
	}

	@media (max-width: 768px) {
		padding-bottom: 172px;
		.title {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
		}

		${RatingsAverage} {
			font-weight: 400 !important;
		}
	}
`;

const HopOnHopOffReviewsSection = ({ tgid }: { tgid: number }) => {
	const { query } = useRouter();
	const product = useSelector(state => getProduct(state, tgid));
	const { reviewsDetails, topReviews } = product;
	const {
		reviewsCount,
		averageRating,
		showRatings,
		reviewCountries,
		ratingsSplit,
	} = reviewsDetails;

	if (!(showRatings && topReviews && topReviews.length > 0)) return null;

	const isMobile = !PlatformUtils.isDesktop();

	const ReviewSection = isMobile ? ReviewSectionMobile : ReviewSectionDesktop;

	return (
		<ReviewSectionWrapper id='Ratings & Reviews'>
			<div className='title'>{strings.PPRS_RATINGS_AND_REVIEWS}</div>
			<Conditional
				if={showRatings && topReviews && topReviews.length > 0}
			>
				<ReviewSection
					product={product}
					params={query}
					userReviews={getReviewsWithImageUrls(product?.topReviews)}
					reviewCountries={reviewCountries}
					averageRating={averageRating}
					showCount={5}
					compactHeader
					ratingsSplit={ratingsSplit ?? {}}
				/>
			</Conditional>
		</ReviewSectionWrapper>
	);
};

export default HopOnHopOffReviewsSection;
