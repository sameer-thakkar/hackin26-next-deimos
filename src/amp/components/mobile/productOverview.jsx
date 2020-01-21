import React from 'react';
import ProductRating from './productRating';
import ProductViewBase from '../common/productOverview';
import Gen from 'Utils/gen';

class ProductOverview extends ProductViewBase {
	getProductPriceWrapper = () => {
		const { currency, listingPrice } = this.props.product;
		if (!listingPrice) return null;
		const { finalPrice, originalPrice, bestDiscount } = listingPrice;
		return (
			<div className='product-price-wrapper'>
				{originalPrice > finalPrice ? (
					<div className='original-price-text'>
						<span>
							from{' '}
							<strike>
								{Gen.formatPrice(originalPrice, currency)}
							</strike>
						</span>
					</div>
				) : null}

				<div className='final-price-text'>
					{finalPrice ? (
						<span className='final-price-value'>
							{Gen.formatPrice(finalPrice, currency)}
						</span>
					) : null}
				</div>
				{bestDiscount >= 3 ? (
					<div className='discount-percentage'>
						<span>save {bestDiscount}%</span>
					</div>
				) : null}
			</div>
		);
	};
	render() {
		const { reviewsDetails } = this.props.product;
		const { averageRating, ratingsCount } = reviewsDetails;

		return (
			<div className='product-overview-wrapper-v2'>
				<div className='product-description-wrapper'>
					<div className='name-rating-wrapper'>
						<div className='product-name-wrapper'>
							<span className='product-name'>
								{this.props.product.get('name')}
							</span>
						</div>
						{ratingsCount > 0 ? (
							<ProductRating
								numRatings={ratingsCount}
								avgRating={averageRating}
							/>
						) : null}
					</div>
					{this.getProductPriceWrapper()}
				</div>
			</div>
		);
	}
}

export default ProductOverview;
