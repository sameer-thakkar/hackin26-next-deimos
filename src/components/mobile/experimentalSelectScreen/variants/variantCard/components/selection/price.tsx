import Conditional from 'Components/common/conditional';

import { Tag } from 'Assets/svg/tag';

import { getDiscountedPrice } from 'Utils/crossSell/baseUtils';
import { getLocalisedPrice } from 'Utils/currencyUtils';
import { convertPixelToRem } from 'Utils/gen';
import { getSavingsString } from 'Utils/productUtils';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';

import { PriceSection, SavingTag } from '../../styles';

import type { PriceProps } from './types';

export const Price = ({
	currenciesMap,
	listingPrice,
	lang,
	isUnavailable,
	isCrossSell,
	hideDiscountEntities,
}: PriceProps) => {
	const {
		originalPrice,
		finalPrice,
		currencyCode,
		otherPricesExist,
		discountInPercent,
	} = listingPrice ?? {};
	const currency = currenciesMap?.[currencyCode];
	const savings = discountInPercent;
	const savingsString = getSavingsString(
		savings,
		null,
		strings.COMBO_UPSELL.SCREEN_TITLE_OFF_PERCENT,
	);
	const scratchPriceAvailable = originalPrice > finalPrice;
	const showScratchPrice =
		(otherPricesExist || scratchPriceAvailable) && !hideDiscountEntities;

	return (
		<PriceSection
			$disablePriceMargin={!showScratchPrice}
			$isUnavailable={isUnavailable || !listingPrice}
			$marginTop={isCrossSell ? convertPixelToRem(8) : null}
		>
			<Conditional if={showScratchPrice || isCrossSell}>
				<div className='from-price-container'>
					<span className='from-text'>
						{otherPricesExist ? strings.FROM + ' ' : ''}
					</span>
					<Conditional if={scratchPriceAvailable || isCrossSell}>
						<p className='scratch-price'>
							{getLocalisedPrice(originalPrice, currency, lang)}
						</p>
					</Conditional>
				</div>
			</Conditional>
			<div className='final-price'>
				<Conditional if={!listingPrice}>
					<div className='sold-out'>{strings.SOLD_OUT}</div>
				</Conditional>
				<div className='price-value'>
					{getLocalisedPrice(
						isCrossSell
							? getDiscountedPrice(finalPrice)
							: finalPrice,
						currency,
						lang,
					)}
				</div>
				<Conditional if={savingsString && !hideDiscountEntities}>
					<SavingTag $isUnavailable={isUnavailable}>
						<Tag
							color={
								isUnavailable ? colors.GREY_DS.G4a : '#088943'
							}
							height={'20px'}
						/>
						<p>{savingsString}</p>
					</SavingTag>
				</Conditional>
			</div>
		</PriceSection>
	);
};
