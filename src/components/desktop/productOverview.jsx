import React from 'react';
import BreadCrumb from '../common/breadCrumb';
import ProductRating from './productRating';
import ProductPageDescriptors from './productPageDescriptors';
import ProductOverviewBase from '../common/productOverview';
import WishlistModal from './wishlistModal';
import WishlistHeart from './wishlistHeart';

class ProductOverview extends ProductOverviewBase {
	componentName = 'product-overview';

	render() {
		const { linkTexts, linkUrls } = this.getBreadCrumbLinks();
		const { product } = this.props;
		const { name, reviewsDetails } = product;
		const className = this.props.disableTranslate ? 'notranslate' : '';
		const { reviewsCount, ratingsCount, averageRating } = reviewsDetails;
		return (
			<div className={`product-overview-wrapper-v2 ${className}`}>
				<BreadCrumb linkTexts={linkTexts} linkUrls={linkUrls} />
				<div className='product-name-wrapper'>
					<h1 className='product-name'>{name}</h1>
					<WishlistHeart
						productId={product.get('id')}
						strokeSymbolId='grey-stroke'
					/>
				</div>
				{ratingsCount > 0 ? (
					<ProductRating
						reviewsCount={reviewsCount}
						numRatings={ratingsCount}
						avgRating={averageRating}
					/>
				) : null}
				<ProductPageDescriptors product={product} />
				<WishlistModal />
			</div>
		);
	}
}

export default ProductOverview;
