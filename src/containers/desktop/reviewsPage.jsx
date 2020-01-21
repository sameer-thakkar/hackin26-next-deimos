import React from 'react';
import { Link } from 'react-router';
import ReviewsPageBase, {
	connectReviewsPage,
	serverFunctions,
} from '../common/reviewsPage';
import asDesktopServerPage from 'Server/desktop/asDesktopServerPage';
import ReviewSection from 'Components/desktop/reviewSection';
import ProductBottomTrustInfo from 'Components/common/productBottomTrustInfo';
import WishlistModal from 'Components/desktop/wishlistModal';
import PageLoader from 'Components/core/common/pageLoader';
import ReviewUtils from 'Utils/reviewUtils';
import ProductUtils from 'Utils/productUtils';
import { strings } from 'Constants/strings';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
import Sticky from 'Components/core/common/sticky';
import HeadoutPitch from 'Components/common/headoutPitch';
import BookButtonCard from './bookButtonCard';

class ReviewsPageElements extends ReviewsPageBase {
	userReviews = ReviewUtils.getReviewsWithImageUrls(
		this.props.product.get('id'),
		this.props.reviews,
	);

	componentName = 'reviews-page';

	render() {
		const {
			product,
			reviews,
			currentCity,
			params,
			host,
			booking,
		} = this.props;
		if (!product || !reviews || !currentCity) {
			return <PageLoader />;
		}

		const { name } = product;
		const productLink = ProductUtils.getCanonicalURL({
			product,
			paramLang: params.lang,
			relative: true,
		});
		return (
			<div>
				<div className='reviews-page-wrapper'>
					<div className='reviews-wrapper-top'>
						<div className='reviews-wrapper'>
							<div className='product-nav'>
								<LSpan>
									<h1>{`${strings.RP_REVIEWS_FOR}${name}`}</h1>
								</LSpan>
								<Link className='product-link' to={productLink}>
									<span>{strings.BROWSE_PRODUCT}</span>
								</Link>
							</div>
							<div className='product-wrapper'>
								{this.userReviews.size > 0 ? (
									<ReviewSection
										params={params}
										userReviews={this.userReviews}
										showCount={20}
										product={product}
									/>
								) : null}
							</div>
						</div>
						<div style={{ width: '32em' }}>
							<Sticky>
								<div className='product-wrapper-right'>
									{booking ? (
										<BookButtonCard
											product={product}
											host={host}
											booking={booking}
										/>
									) : null}
									<HeadoutPitch host={host} />
								</div>
							</Sticky>
						</div>
					</div>
					<div className='reviews-wrapper-bottom'>
						<ProductBottomTrustInfo />
					</div>
				</div>
				<WishlistModal />
			</div>
		);
	}
}

const asDesktopReviewsPage = asDesktopServerPage(serverFunctions);
const makeDesktopReviewsPage = comp =>
	asDesktopReviewsPage(connectReviewsPage(comp));

const ReviewsPage = makeDesktopReviewsPage(ReviewsPageElements);

export default ReviewsPage;
