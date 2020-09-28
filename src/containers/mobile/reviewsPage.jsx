import React from 'react';
import Link from 'next/link';
import ReviewsPageBase, { connectReviewsPage } from '../common/reviewsPage';
import ReviewSection from 'Components/mobile/reviewSection';
import { getReviewsWithImageUrls } from 'Utils/reviewUtils';
import PageLoader from 'Components/common/pageLoader';
import { getURLSlugForEntity } from 'Utils/productUtils';
import { strings } from 'Constants/strings';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import HelmetUtilities from 'Utils/helmetUtils';

class ReviewsPageElements extends ReviewsPageBase {
	constructor(props, context) {
		super(props, context);
		this.userReviews = getReviewsWithImageUrls(
			props.product.get('id'),
			props.reviews,
		);
	}

	state = {
		overlayVisible: false,
		overlayHeader: 'header stuff',
		overlayBody: 'body stuff',
		overlayFooter: null,
		overlayHeaderClass: '',
		showPushNotification: false,
	};

	componentName = 'reviews-page';

	render() {
		const { product, reviews, params, helmetFunctions } = this.props;
		if (!product || !reviews) {
			return <PageLoader />;
		}

		const userReviews = this.userReviews;
		const { reviewsDetails, name } = product;
		const {
			reviewsCount,
			ratingsCount,
			averageRating,
			ratingsSplit,
		} = reviewsDetails;
		const productLink = getURLSlugForEntity({
			product,
			paramLang: params.lang,
			relative: true,
		});

		return (
			<div className='reviews-page-wrapper'>
				<HelmetUtilities {...helmetFunctions} />
				<div className='product-nav'>
					<LSpan>
						<h1>
							{strings.RP_REVIEWS_FOR}
							{name}
						</h1>
					</LSpan>
					<Link
						prefetch={false}
						className='product-link'
						href={productLink}
					>
						<a className='product-link'>
							<span>{strings.BROWSE_PRODUCT}</span>
						</a>
					</Link>
				</div>
				<ReviewSection
					userReviews={userReviews}
					averageRating={averageRating}
					collapsed={false}
					reviewsCount={reviewsCount}
					ratingsCount={ratingsCount}
					ratingsSplit={ratingsSplit}
				/>
			</div>
		);
	}
}

const makeMobileReviewsPage = comp => connectReviewsPage(comp);

const ReviewsPage = makeMobileReviewsPage(ReviewsPageElements);

export default ReviewsPage;
