import React from 'react';
import classNames from 'classnames';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import Conditional from 'Components/common/conditional';
import PriceVariesByGroupSize from 'Components/common/priceVariesByGroupSize';

import { formatPrice } from 'Utils/gen';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';

const OriginalPriceText = styled.div`
	font-size: 0.75rem;
	font-family: ${fonts.HALYARD.TEXT};
	color: ${colors.GREY['88']};

	.original-price {
		text-decoration: line-through;
		font-size: 0.75rem;
	}
`;

const FinalPriceWrapper = styled.div`
  font-family: ${fonts.HALYARD.DISPLAY};
  font-weight: 500;
  margin-top: 1px;
  display: flex;
  align-items: center;

  .final-price-value {
    font-size: 1.125rem;

    &.discounted {
        color: ${colors.OKAY_GREEN_DARK_TONE};
    }
  }

  .discount-percentage {
    margin-left: 0.5rem;
    padding: 0.25rem 0.375rem;
    border-radius: 0.25rem;

    font-size: 0.6875rem;
    font-family: ${fonts.HALYARD.TEXT};
    letter-spacing: 0.0125rem;
    line-height: 0.75rem;
    font-weight: ${fonts.FONT_WEIGHT.NORMAL};
    color: ${colors.WHITE};
    background-color: ${colors.GREEN_3};
`;

type Props = {
	currency?: any;
	listingPrice?: any;
};

const ProductPriceSection = ({ currency, listingPrice }: Props) => {
	if (!listingPrice) return null;

	const {
		finalPrice,
		originalPrice,
		otherPricesExist,
		type: paxProfileType,
	} = listingPrice;
	const isDiscounted = originalPrice > finalPrice;

	return (
		<div className='product-price-section'>
			<OriginalPriceText>
				<Conditional if={otherPricesExist || isDiscounted}>
					{`${strings.FROM} `}
					<Conditional if={isDiscounted}>
						<span className='original-price'>
							{formatPrice(originalPrice, currency)}
						</span>
					</Conditional>
				</Conditional>
			</OriginalPriceText>

			<FinalPriceWrapper>
				<Conditional if={finalPrice}>
					<span
						className={classNames({
							'final-price-value': true,
							discounted: isDiscounted,
						})}
					>
						{formatPrice(finalPrice, currency)}
					</span>
				</Conditional>
			</FinalPriceWrapper>

			<PriceVariesByGroupSize paxProfileType={paxProfileType} />
		</div>
	);
};

export default ProductPriceSection;
