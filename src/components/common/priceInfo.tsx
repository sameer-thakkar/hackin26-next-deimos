import React from 'react';

import { formatPrice } from 'Utils/gen';
import PlatformUtils from 'Utils/platformUtils';

import { strings } from 'Constants/strings';

import LeftRightContent from '../mobile/leftRightContent';

import LSpan from './localizedTags/localizedSpan';

type Props = {
	priceTag: any;
	hasSingleVariant?: boolean;
	showFrom?: boolean;
};

const PriceInfo = ({ hasSingleVariant, priceTag, showFrom }: Props) => {
	if (!priceTag) return null;

	const { price, originalPrice, discountInPercent, currency } = priceTag;

	return (
		<div className='from-price-wrapper'>
			{!hasSingleVariant && showFrom ? (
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
			{discountInPercent && discountInPercent >= 3 ? (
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

export default PriceInfo;
