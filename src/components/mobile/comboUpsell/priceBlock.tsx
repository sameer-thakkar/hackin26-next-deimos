import React from 'react';

import { css } from '@headout/pixie/css';

import Conditional from 'Components/common/conditional';
import LH4 from 'Components/common/localizedTags/localizedHeading4';
import Price from 'Components/common/price';
import PriceVariesByGroupSize from 'Components/common/priceVariesByGroupSize';

import { useIntlAdapter } from 'I18n/useIntlAdapter';

import type { MComboUpsell } from './interfaces';
import { UpsellCardFinalPrice, UpsellCardPriceContainer } from './styles';

type TParentComponentType = 'CARD' | 'SHEET';

interface IPriceBlock {
	type: TParentComponentType;
	listingPrice: MComboUpsell.IListingPrice;
	comboDiscount: number;
}

const fitContentStyle = css({
	width: 'fit-content',
});

const PriceBlock = ({ type, listingPrice, comboDiscount }: IPriceBlock) => {
	const intl = useIntlAdapter();
	if (!listingPrice) {
		return null;
	}
	const isExperienceCard = type === 'CARD';
	const {
		originalPrice,
		finalPrice,
		currencyCode,
		type: paxProfileType,
	} = listingPrice;
	const shouldShowScratchPrice =
		isExperienceCard && Number(originalPrice) > Number(finalPrice);

	return (
		<div className={fitContentStyle}>
			<UpsellCardPriceContainer $isExperienceCard={isExperienceCard}>
				<Conditional if={shouldShowScratchPrice}>
					<div className='upsell-card-from-price'>
						{intl.t('FROM')}{' '}
						<Price
							currencyCode={currencyCode}
							amount={originalPrice}
						/>
					</div>
				</Conditional>
				<UpsellCardFinalPrice>
					<LH4>
						<Price
							currencyCode={currencyCode}
							amount={finalPrice}
							className={`${
								isExperienceCard
									? 'upsell-final-price-heading_xs'
									: 'upsell-final-price-heading_small'
							}`}
						/>
					</LH4>
					<Conditional if={isExperienceCard && comboDiscount !== 0}>
						<div className='upsell-card-discount'>
							{intl.formatMessage(
								'COMBO_UPSELL.OFF_WITH_PERCENT',
								comboDiscount,
							)}
						</div>
					</Conditional>
				</UpsellCardFinalPrice>
			</UpsellCardPriceContainer>
			<PriceVariesByGroupSize paxProfileType={paxProfileType} />
		</div>
	);
};

export default PriceBlock;
