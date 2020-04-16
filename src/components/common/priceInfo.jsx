import React from 'react';
import PropTypes from 'prop-types';
import LSpan from '../core/common/localizedTags/localizedSpan';
import LeftRightContent from '../mobile/leftRightContent';
import { strings } from 'Constants/strings';
import Gen from 'Utils/gen';

const PriceInfo = ({ isSingleVariant, priceTag, showFrom }) => {
	if (!priceTag) {
		return null;
	}
	const { price, originalPrice, discountInPercent, currency } = priceTag;
	return (
		<div className='from-price-wrapper'>
			{!isSingleVariant && showFrom ? (
				<div className='from-text'>
					<LSpan>{strings.CMN_FROM}</LSpan>
				</div>
			) : null}
			<LeftRightContent
				className='left-right-section'
				left={
					<span className='original-price'>
						{originalPrice > price
							? Gen.formatPrice(originalPrice, currency)
							: null}
					</span>
				}
				right={
					<span className='final-price'>
						{Gen.formatPrice(price, currency)}
					</span>
				}
			/>
			{discountInPercent && discountInPercent > 0 ? (
				<div>
					<LSpan className='discount'>
						{strings.formatString(
							strings.VPPI_DISCOUNT,
							discountInPercent.toFixed(),
						)}
					</LSpan>
				</div>
			) : null}
		</div>
	);
};

PriceInfo.propTypes = {
	priceTag: PropTypes.object.isRequired,
	isSingleVariant: PropTypes.bool,
	showFrom: PropTypes.bool,
};

export default PriceInfo;
