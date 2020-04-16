import React from 'react';
import PropTypes from 'prop-types';
import LSpan from '../core/common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';
import Gen from 'Utils/gen';

const PriceInfoSeatMap = ({ priceTag, showFrom }) => {
	if (!priceTag) {
		return null;
	}
	const { price, originalPrice, discountInPercent, currency } = priceTag;
	const discountValue = discountInPercent || 0;
	return (
		<div className='from-price-wrapper-seatmap'>
			{showFrom ? (
				<div className='from-text-container'>
					<LSpan className='text from-text'>{strings.CMN_FROM}</LSpan>
				</div>
			) : null}
			<div className='left-right-section'>
				<LSpan className='text original-price'>
					{originalPrice > price
						? Gen.formatPrice(originalPrice, currency)
						: ''}
				</LSpan>
				<span className='text final-price'>
					{Gen.formatPrice(price, currency)}
				</span>
			</div>
			<div>
				<LSpan
					className={`discount ${
						discountInPercent >= 3 ? '' : 'hidden'
					}`}
				>
					{strings.formatString(
						strings.VPPI_DISCOUNT,
						discountValue.toFixed(),
					)}
				</LSpan>
			</div>
		</div>
	);
};

PriceInfoSeatMap.propTypes = {
	priceTag: PropTypes.object.isRequired,
	showFrom: PropTypes.bool,
};

export default PriceInfoSeatMap;
