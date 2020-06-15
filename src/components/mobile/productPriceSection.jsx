import Conditional from 'Components/core/common/conditional';
import Gen from 'Utils/gen';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';
import React from 'react';
import PropTypes from 'prop-types';

const ProductPriceSection = ({ currency, listingPrice }) => {
	if (!listingPrice ) return null;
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

ProductPriceSection.propTypes = {
	currency: PropTypes.object.isRequired,
	listingPrice: PropTypes.object,
};

export default ProductPriceSection;
