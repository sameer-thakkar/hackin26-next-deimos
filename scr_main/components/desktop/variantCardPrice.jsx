/* Node modules */
import React from 'react';
import PropTypes from 'prop-types';
/* Utilities */
import PricingUtils from 'Utils/pricingUtils';

const VariantCardPrice = ({ inventory, priceProfileMap, currency }) => {
	const {
		price,
		originalPrice,
		discount,
		discountInPercent,
	} = PricingUtils.getPriceTag(inventory, priceProfileMap, currency);
	const { localSymbol } = currency;
	return (
		<div className='variant-card-price-wrapper'>
			<span className='final-price'>
				{localSymbol}
				{price}
			</span>
			{originalPrice > price ? (
				<span className='original-price'>
					{`${localSymbol}${originalPrice}`}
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
