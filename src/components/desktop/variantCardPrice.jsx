import React from 'react';
import PropTypes from 'prop-types';
import PricingUtils from 'Utils/pricingUtils';
import Gen from 'Utils/gen';

const VariantCardPrice = ({ inventory, priceProfileMap, currency }) => {
	const {
		price,
		originalPrice,
		discount,
		discountInPercent,
	} = PricingUtils.getPriceTag(inventory, priceProfileMap, currency);
	return (
		<div className='variant-card-price-wrapper'>
			<span className='final-price'>
				{Gen.formatPrice(price, currency)}
			</span>
			{originalPrice > price ? (
				<span className='original-price'>
					{Gen.formatPrice(originalPrice, currency)}
				</span>
			) : null}
			{discount && discount >= 3 ? (
				<div className='discount'>
					<span>{`${discountInPercent.toFixed()}% OFF`}</span>
				</div>
			) : null}
		</div>
	);
};

VariantCardPrice.propTypes = {
	inventory: PropTypes.object.isRequired,
	priceProfileMap: PropTypes.object.isRequired,
	currency: PropTypes.object.isRequired,
};

export default VariantCardPrice;
