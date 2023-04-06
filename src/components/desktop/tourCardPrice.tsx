import React from 'react';

import { formatPrice } from 'Utils/gen';
import { getPriceTag } from 'Utils/pricingUtils';

import { strings } from 'Constants/strings';

type Props = {
    inventory: any;
    currency: any;
};

const TourCardPrice = ({ inventory, currency }: Props) => {
// @ts-expect-error TS(2339): Property 'price' does not exist on type '{ price: ... Remove this comment to see the full error message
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

export default TourCardPrice;
