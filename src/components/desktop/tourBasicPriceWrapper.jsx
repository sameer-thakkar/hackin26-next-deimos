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

const TourBasicPriceWrapper = ({
	product,
	isDiscountedFutures,
	isDiscountedFuturesBanner,
}) => {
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
			{(otherPricesExist) && (
				<div className='from-text'>
					<LSpan
						className={`${
							isDiscountedFuturesBanner ? 'banner-from-text' : ''
						}`}
					>
						{strings.BBC_FROM}
					</LSpan>
				</div>
			)}
			<div className='price-discount-wrapper'>
				<div className='listing-price'>
					<div
						className={`${
							isDiscountedFuturesBanner
								? ' final-price-text banner-final-price-text'
								: 'final-price-text'
						}`}
					>
						{Gen.formatPrice(finalPrice, currency)}
					</div>
					{originalPrice > finalPrice && (
						<div
							className={`${
								isDiscountedFuturesBanner
									? 'original-price-text banner-original-price-text'
									: 'original-price-text'
							}`}
						>
							{Gen.formatPrice(originalPrice, currency)}
						</div>
					)}
				</div>
				{bestDiscount >= 3 && !isDiscountedFuturesBanner && (
					<div className='listing-cta'>
						<LSpan className='discount-percentage'>
							{strings.formatString(
								strings.BBC_SAVE_DISCOUNT,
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
		</div>
	);
};

TourBasicPriceWrapper.propTypes = {
	product: PropTypes.object,
	isDiscountedFutures: PropTypes.bool,
	isDiscountedFuturesBanner: PropTypes.bool,
};

export default TourBasicPriceWrapper;
