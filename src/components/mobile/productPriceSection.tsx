import React from 'react';
import styled from 'styled-components';

import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';

import { formatPrice } from 'Utils/gen';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';

const OriginalPriceText = styled.div`
	font-size: 1.2rem;
	font-family: ${fonts.HALYARD.TEXT};
	color: ${colors.GREY['88']};

	.original-price {
		text-decoration: line-through;
		font-size: 1.2rem;
	}
`;

const FinalPriceWrapper = styled.div`
	font-family: ${fonts.HALYARD.DISPLAY};
	font-weight: 500;
	margin-top: 1px;
	font-family: 500;
	display: flex;
	align-items: center;

	.final-price-value {
		font-size: 1.8rem;
	}

	.discount-percentage {
		margin-left: 0.8rem;
		padding: 0.4rem 0.6rem;
		border-radius: 0.2rem;

		font-size: 1.1rem;
		font-family: ${fonts.HALYARD.TEXT};
		letter-spacing: 0.02rem;
		line-height: 1.2rem;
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

	const { finalPrice, originalPrice, bestDiscount } = listingPrice;

	return (
		<div>
			<OriginalPriceText>
				<Conditional if={originalPrice > finalPrice}>
					{`${strings.FROM} `}
				</Conditional>

				<Conditional if={originalPrice > finalPrice}>
					<span className='original-price'>
						{formatPrice(originalPrice, currency)}
					</span>
				</Conditional>
			</OriginalPriceText>

			<FinalPriceWrapper>
				<Conditional if={finalPrice}>
					<span className='final-price-value'>
						{formatPrice(finalPrice, currency)}
					</span>
				</Conditional>

				<Conditional if={bestDiscount >= 3}>
					<LSpan className='discount-percentage'>
						{strings.formatString(
							strings.SAVE_PERCENT,
							bestDiscount,
						)}
					</LSpan>
				</Conditional>
			</FinalPriceWrapper>
		</div>
	);
};

export default ProductPriceSection;
