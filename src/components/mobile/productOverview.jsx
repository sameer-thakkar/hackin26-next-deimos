import React from 'react';
import { Cookies, withCookies } from 'react-cookie';
import PropTypes from 'prop-types';
import ProductRating from './productRating';
import ProductPageDescriptors from './productPageDescriptors';
import ProductViewBase from 'Components/common/productOverview';
import Gen from 'Utils/gen';
/* Components */
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
import EmbedSvg from 'Components/core/common/embedSVG';
import Conditional from 'Components/core/common/conditional';
/* Const */
import { strings } from 'Constants/strings';

class ProductOverview extends ProductViewBase {
	static propTypes = {
		product: PropTypes.object.isRequired,
		cookies: PropTypes.instanceOf(Cookies),
	};

	boostersSvg = require('Static/svg/boosters.svg');

	getProductPriceWrapper = () => {
		const { currency, listingPrice } = this.props.product;
		if (!listingPrice) return null;
		const { finalPrice, originalPrice, bestDiscount } = listingPrice;
		return (
			<div className='product-price-wrapper'>
				<Conditional if={originalPrice > finalPrice}>
					<div className='original-price-text'>
						<span>
							from{' '}
							<strike>
								{Gen.formatPrice(originalPrice, currency)}
							</strike>
						</span>
					</div>
				</Conditional>

				<div className='final-price-text'>
					<Conditional if={finalPrice}>
						<span className='final-price-value'>
							{Gen.formatPrice(finalPrice, currency)}
						</span>
					</Conditional>
				</div>
				<Conditional if={bestDiscount >= 3}>
					<div className='discount-percentage'>
						<LSpan>
							{strings.formatString(
								strings.SAVE_PERCENT,
								bestDiscount,
							)}
						</LSpan>
					</div>
				</Conditional>
			</div>
		);
	};

	render() {
		const { product } = this.props;
		const { reviewsDetails, name, reviewSectionRef } = product;
		const { averageRating, ratingsCount } = reviewsDetails;
		const peopleWatching = false;
		return (
			<div className='product-overview-wrapper-v2'>
				<div className='product-description-wrapper'>
					<div className='name-rating-wrapper'>
						<div className='product-name-wrapper'>
							<h1 className='product-name'>{name}</h1>
						</div>
						<Conditional if={ratingsCount > 0}>
							<ProductRating
								reviewSectionRef={reviewSectionRef}
								numRatings={ratingsCount}
								avgRating={averageRating}
							/>
						</Conditional>
					</div>
					{this.getProductPriceWrapper()}
				</div>
				{peopleWatching ? (
					<p className='cvr-boosters people-watching'>
						<EmbedSvg
							path={this.boostersSvg}
							symbolID='people-watching'
						/>
						{`${peopleWatching} ${strings.CVRB.PEOPLE_WATCHING}`}
					</p>
				) : null}
				<ProductPageDescriptors product={product} />
			</div>
		);
	}
}

export default withCookies(ProductOverview);
