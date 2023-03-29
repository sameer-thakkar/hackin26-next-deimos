import React from 'react';
import PropTypes from 'prop-types';

import { formatPrice } from 'Utils/gen';
import { getPriceTag } from 'Utils/pricingUtils';

import { strings } from 'Constants/strings';

const TourCardPrice = ({ inventory, currency }) => {
	const { price, originalPrice, discount, discountInPercent } = getPriceTag(
		inventory,
		currency,
	);
	return (
		<div className='tour-card-price-wrapper'>
			<div className='tour-card-price-details'>
				<div className='final-price'>
					{formatPrice(price, currency, true, 6)}
				</div>
				{originalPrice > price ? (
					<div className='original-price'>
						{formatPrice(originalPrice, currency, true, 6)}
					</div>
				) : null}
			</div>
			{discount && discount >= 3 ? (
				<div className='discount'>
					<span>
						{strings.formatString(
							strings.VPPI_DISCOUNT,
							discountInPercent.toFixed(),
						)}
					</span>
				</div>
			) : null}
		</div>
	);
};

TourCardPrice.propTypes = {
	inventory: PropTypes.object.isRequired,
	currency: PropTypes.object.isRequired,
};

export default TourCardPrice;
