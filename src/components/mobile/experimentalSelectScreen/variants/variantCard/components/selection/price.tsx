import Conditional from 'Components/common/conditional';

import { Tag } from 'Assets/svg/tag';

import { getLocalisedPrice } from 'Utils/currencyUtils';
import { getSavingsString } from 'Utils/productUtils';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';

import { PriceSection, SavingTag } from '../../styles';

import { PriceProps } from './types';

export const Price = ({
	currenciesMap,
	listingPrice,
	lang,
	isUnavailable,
}: PriceProps) => {
	const {
		originalPrice,
		finalPrice,
		currencyCode,
		otherPricesExist,
		discountInPercent,
	} = listingPrice || {};

	const currency = currenciesMap?.[currencyCode];

	const scratchPriceAvailable = originalPrice > finalPrice;

	const savings = discountInPercent;
	const savingsString = getSavingsString(
		savings,
		null,
		strings.COMBO_UPSELL.SCREEN_TITLE_OFF_PERCENT,
	);

	return (
		<PriceSection
			$disablePriceMargin={!(otherPricesExist || scratchPriceAvailable)}
			$isUnavailable={isUnavailable || !listingPrice}
		>
			<Conditional if={otherPricesExist || scratchPriceAvailable}>
				<span className='from-text'>
					{otherPricesExist ? strings.FROM + ' ' : ''}
				</span>
				<Conditional if={scratchPriceAvailable}>
					<p className='scratch-price'>
						{getLocalisedPrice(originalPrice, currency, lang)}
					</p>
				</Conditional>
			</Conditional>
			<div className='final-price'>
				<Conditional if={!listingPrice}>
					<div className='sold-out'>{strings.SOLD_OUT}</div>
				</Conditional>
				<div className='price-value'>
					{getLocalisedPrice(finalPrice, currency, lang)}
				</div>
				<Conditional if={savingsString}>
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
