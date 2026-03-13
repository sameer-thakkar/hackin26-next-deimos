import React from 'react';

import { getDiscountedPrice } from 'Utils/crossSell/baseUtils';
import { formatPrice } from 'Utils/currencyUtils';
import PlatformUtils from 'Utils/platformUtils';

import { strings } from 'Constants/strings';

import LeftRightContent from '../mobile/leftRightContent';

import LSpan from './localizedTags/localizedSpan';
import Conditional from './conditional';

type Props = {
	priceTag: any;
	hasSingleVariant?: boolean;
	showFrom?: boolean;
	isCrossSell?: boolean;
	showOriginalPriceAsPrimary?: boolean;
};

const PriceInfo = ({
	hasSingleVariant,
	priceTag,
	showFrom,
	isCrossSell = false,
	showOriginalPriceAsPrimary = false,
}: Props) => {
	if (!priceTag) {
		return null;
	}

	const { price, originalPrice, discountInPercent, currency } = priceTag;
	const showScratchPrice = originalPrice > price && !isCrossSell;

	return (
		<div className='from-price-wrapper'>
			<Conditional if={!hasSingleVariant && showFrom}>
				<div className='from-text'>
					<LSpan>{strings.FROM}</LSpan>
				</div>
			</Conditional>
			<LeftRightContent
				className='left-right-section'
				left={
					<span className='original-price'>
						<Conditional
							if={showScratchPrice && !showOriginalPriceAsPrimary}
						>
							{formatPrice(originalPrice, currency)}
						</Conditional>
					</span>
				}
				right={
					<span className='final-price'>
						{isCrossSell
							? formatPrice(getDiscountedPrice(price), currency)
							: formatPrice(
									showOriginalPriceAsPrimary
										? originalPrice
										: price,
									currency,
							  )}
					</span>
				}
			/>

			<Conditional if={isCrossSell}>
				<span className='discount-price'>
					{formatPrice(price, currency)}
				</span>
			</Conditional>

			<Conditional
				if={
					!showOriginalPriceAsPrimary &&
					discountInPercent &&
					discountInPercent >= 3 &&
					!isCrossSell
				}
			>
				<div>
					<LSpan className='discount'>
						{PlatformUtils.isDesktop()
							? strings.formatString(
									strings.VPPI_DISCOUNT,
									discountInPercent.toFixed(),
							  )
							: strings.formatString(
									strings.OFF_PERCENT,
									discountInPercent.toFixed(),
							  )}
					</LSpan>
				</div>
			</Conditional>
		</div>
	);
};

export default PriceInfo;
