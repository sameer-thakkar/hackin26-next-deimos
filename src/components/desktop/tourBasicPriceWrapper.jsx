/* Node Dependencies */
import React from 'react';
import PropTypes from 'prop-types';

/* Components/Containers */
import EmbedSvg from 'Components/core/common/embedSVG';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';

/* Constants */
import { strings } from 'Constants/strings';

/* Utilities */
import Gen from 'Utils/gen';

/* SVGs */
import ProductPageSvg from 'Static/svg/product-page.svg';

const TourBasicPriceWrapper = ({ product, isDiscountedFutures }) => {
	const { currency, listingPrice, discountedFuturesListingPrice } = product;
	const pricingObject = isDiscountedFutures
		? discountedFuturesListingPrice
		: listingPrice;
	const {
		finalPrice,
		originalPrice,
		bestDiscount,
		otherPricesExist,
	} = pricingObject;
	return (
		<div className='basic-price-wrapper'>
			{otherPricesExist && (
				<div className='from-text'>
					<LSpan>{strings.BBC_FROM}</LSpan>
				</div>
			)}
			<div className='listing-price'>
				<div className='final-price-text'>
					{Gen.formatPrice(finalPrice, currency)}
				</div>
				{originalPrice > finalPrice && (
					<div className='original-price-text'>
						{Gen.formatPrice(originalPrice, currency)}
					</div>
				)}
			</div>
			{bestDiscount >= 3 && (
				<div className='listing-cta'>
					<LSpan className='discount-percentage'>
						{strings.formatString(
							strings.BBC_BEST_DISCOUNT,
							bestDiscount,
						)}
						<EmbedSvg
							path={ProductPageSvg}
							symbolID='currency-tease'
						/>
					</LSpan>
				</div>
			)}
		</div>
	);
};

TourBasicPriceWrapper.propTypes = {
	product: PropTypes.object,
	isDiscountedFutures: PropTypes.bool,
};

export default TourBasicPriceWrapper;
