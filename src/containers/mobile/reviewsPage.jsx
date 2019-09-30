import React from 'react';
import { Link } from 'react-router';
import ReviewsPageBase, {
	connectReviewsPage,
	serverFunctions,
} from '../common/reviewsPage';
import asMobileServerPage from 'Server/mobile/asMobileServerPage';
import ReviewSection from 'Components/mobile/reviewSection';
import ReviewUtils from 'Utils/reviewUtils';
import PageLoader from 'Components/core/common/pageLoader';
import ProductUtils from 'Utils/productUtils';
import { strings } from 'Constants/strings';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';

class ReviewsPageElements extends ReviewsPageBase {
	constructor(props, context) {
		super(props, context);
		this.userReviews = ReviewUtils.getReviewsWithImageUrls(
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
		const { product, reviews, params } = this.props;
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
		const productLink = ProductUtils.getCanonicalURL({
			product,
			paramLang: params.lang,
			relative: true,
		});

		return (
			<div className='reviews-page-wrapper'>
				<div className='product-nav'>
					<LSpan>
						<h1>
							{strings.RP_REVIEWS_FOR}
							{name}
						</h1>
					</LSpan>
					<Link className='product-link' to={productLink}>
						<span>{strings.BROWSE_PRODUCT}</span>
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

const asMobileReviewsPage = asMobileServerPage(serverFunctions);
const makeMobileReviewsPage = comp =>
	asMobileReviewsPage(connectReviewsPage(comp));

const ReviewsPage = makeMobileReviewsPage(ReviewsPageElements);

export default ReviewsPage;
