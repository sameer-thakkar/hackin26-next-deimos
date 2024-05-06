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
		<PriceSection $isUnavailable={isUnavailable || !listingPrice}>
			<Conditional if={otherPricesExist || scratchPriceAvailable}>
				<p>
					{otherPricesExist ? strings.FROM + ' ' : ''}
					<Conditional if={scratchPriceAvailable}>
						<span>
							{getLocalisedPrice(originalPrice, currency, lang)}
						</span>
					</Conditional>
				</p>
			</Conditional>
			<div className='final-price'>
				<Conditional if={!listingPrice}>
					<h6>{strings.SOLD_OUT}</h6>
				</Conditional>
				<h6>{getLocalisedPrice(finalPrice, currency, lang)}</h6>

				<Conditional if={savingsString}>
					<SavingTag $isUnavailable={isUnavailable}>
						<Tag
							color={
								isUnavailable ? colors.GREY_DS.G4a : '#088943'
							}
							height={'23.5px'}
						/>
						<p>{savingsString}</p>
					</SavingTag>
				</Conditional>
			</div>
		</PriceSection>
	);
};
