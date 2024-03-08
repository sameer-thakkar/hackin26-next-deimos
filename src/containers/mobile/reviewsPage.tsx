import React from 'react';
import Link from 'next/link';
import styled from 'styled-components';

import ReviewsPageBase, {
	connectReviewsPage,
} from 'Containers/common/reviewsPage';

import LSpan from 'Components/common/localizedTags/localizedSpan';
import PageLoader from 'Components/common/pageLoader';
import ReviewSection from 'Components/mobile/reviewSection';

import { LeftArrowSvg } from 'Assets/svg/product';

import HelmetUtilities from 'Utils/helmetUtils';
import { getURLSlugForEntity } from 'Utils/productUtils';
import { getReviewsWithImageUrls } from 'Utils/reviewUtils';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';

const ReviewsPageWrapper = styled.div`
	padding: 2.4rem;
`;

const ProductNav = styled.div`
	display: flex;
	align-items: flex-start;
	padding-bottom: 1.2rem;
	margin-bottom: 1.6rem;
	border-bottom: 1px solid ${colors.GREY.E2};

	a {
		margin-right: 1.1rem;
		margin-top: 0.4rem;
		padding: 1rem;
		border-radius: 100%;
		border: 1px solid ${colors.GREY.C4};

		svg {
			height: 2rem;
			width: 2rem;
		}
	}

	h1 {
		font-family: ${fonts.HALYARD.DISPLAY};
		font-weight: ${fonts.FONT_WEIGHT.MEDIUM};
		font-size: 2.1rem;
		letter-spacing: 0.04rem;
	}
`;

class ReviewsPageElements extends ReviewsPageBase {
	constructor(props: any, context: any) {
		super(props, context);
		(this as any).userReviews = getReviewsWithImageUrls(props.reviews);
	}
	componentName = 'reviews-page';

	render() {
		const {
			product,
			reviews,
			params,
			// @ts-expect-error TS(2339): Property 'helmetFunctions' does not exist on type ... Remove this comment to see the full error message
			helmetFunctions,
		} = this.props;
		if (!product || !reviews) {
			return <PageLoader />;
		}

		const userReviews = (this as any).userReviews;
		const { reviewsDetails, name } = product;
		const {
			reviewsCount,
			ratingsCount,
			averageRating,
			ratingsSplit,
			reviewCountries,
		} = reviewsDetails;
		const productLink = getURLSlugForEntity({
			product,
			paramLang: params.lang,
			relative: true,
		});

		return (
			<ReviewsPageWrapper>
				<HelmetUtilities {...helmetFunctions} />
				<ProductNav>
					{/* @ts-expect-error TS(2322): Type 'string | null' is not assignable to type 'Ur... Remove this comment to see the full error message */}
					<Link className='product-link' href={productLink}>
						<a>
							<LeftArrowSvg />
						</a>
					</Link>
					<LSpan>
						<h1>{name}</h1>
					</LSpan>
				</ProductNav>

				<ReviewSection
					userReviews={userReviews}
					averageRating={averageRating}
					collapsed={false}
					compactHeader
					reviewsCount={reviewsCount}
					ratingsCount={ratingsCount}
					ratingsSplit={ratingsSplit}
					currentLanguage={params.lang}
					product={product}
					reviewCountries={reviewCountries}
				/>
			</ReviewsPageWrapper>
		);
	}
}

const makeMobileReviewsPage = (comp: any) => connectReviewsPage(comp);

const ReviewsPage = makeMobileReviewsPage(ReviewsPageElements);

export default ReviewsPage;
