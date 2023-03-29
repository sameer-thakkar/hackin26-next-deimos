import React from 'react';
import PropTypes from 'prop-types';

import { formatPrice } from 'Utils/gen';
import PlatformUtils from 'Utils/platformUtils';

import { strings } from 'Constants/strings';

import LeftRightContent from '../mobile/leftRightContent';

import LSpan from './localizedTags/localizedSpan';

const PriceInfo = ({ hasSingleTour, priceTag, showFrom }) => {
	if (!priceTag) return null;

	const { price, originalPrice, discountInPercent, currency } = priceTag;

	return (
		<div className='from-price-wrapper'>
			{!hasSingleTour && showFrom ? (
				<div className='from-text'>
					<LSpan>{strings.FROM}</LSpan>
				</div>
			) : null}
			<LeftRightContent
				className='left-right-section'
				left={
					<span className='original-price'>
						{originalPrice > price
							? formatPrice(originalPrice, currency)
							: null}
					</span>
				}
				right={
					<span className='final-price'>
						{formatPrice(price, currency)}
					</span>
				}
			/>
			{discountInPercent && discountInPercent > 0 ? (
				<div>
					<LSpan className='discount'>
						{PlatformUtils.isDesktop()
							? strings.formatString(
									strings.VPPI_DISCOUNT,
									discountInPercent.toFixed(),
							  )
							: strings.formatString(
									strings.SAVE_PERCENT,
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
	hasSingleTour: PropTypes.bool,
	showFrom: PropTypes.bool,
};

export default PriceInfo;
