import React from 'react';

import { Text } from '@headout/eevee';
import { css } from '@headout/pixie/css';

import Conditional from 'Components/common/conditional';
import DiscountTag from 'Components/common/discountTag';
import PriceVariesByGroupSize from 'Components/common/priceVariesByGroupSize';

import { formatPrice } from 'Utils/currencyUtils';
import { getProductDiscountString } from 'Utils/productUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

// Wrapper for "from" text and strikethrough price (horizontal layout when discounted)
const fromPriceRowStyles = css({
	display: 'flex',
	alignItems: 'flex-start',
	gap: 'space.2',
});

const originalPriceStyles = css({
	textDecoration: 'line-through',
});

// Wrapper for final price and discount badge
const finalPriceWrapperStyles = css({
	display: 'flex',
	alignItems: 'center',
	gap: 'space.6',
});

type Props = {
	currency?: any;
	listingPrice?: any;
};

const ProductPriceSection = ({ currency, listingPrice }: Props) => {
	const intl = useIntlAdapter();
	if (!listingPrice) return null;

	const {
		finalPrice,
		originalPrice,
		bestDiscount,
		otherPricesExist,
		type: paxProfileType,
	} = listingPrice;
	const isDiscounted = originalPrice > finalPrice;
	const discountString = getProductDiscountString(bestDiscount, intl);

	return (
		<div className='product-price-section'>
			{/* Show "from" text with optional strikethrough price */}
			<Conditional if={otherPricesExist || isDiscounted}>
				<div className={fromPriceRowStyles}>
					<Text
						as='span'
						textStyle='ui.label.small'
						color='core.grey.600'
					>
						{intl.t('FROM')}
					</Text>
					<Conditional if={isDiscounted}>
						<Text
							as='span'
							className={originalPriceStyles}
							textStyle='ui.label.small'
							color='core.grey.600'
						>
							{formatPrice(originalPrice, currency)}
						</Text>
					</Conditional>
				</div>
			</Conditional>

			{/* Final price with optional discount badge */}
			<div className={finalPriceWrapperStyles}>
				<Conditional if={finalPrice}>
					<Text
						as='span'
						textStyle='heading.regular'
						color='core.grey.800'
					>
						{formatPrice(finalPrice, currency)}
					</Text>
				</Conditional>

				{/* Show discount badge only if discount is >= 3% */}
				<Conditional if={bestDiscount && bestDiscount >= 3}>
					<DiscountTag discount={discountString} />
				</Conditional>
			</div>

			<PriceVariesByGroupSize paxProfileType={paxProfileType} />
		</div>
	);
};

export default ProductPriceSection;
