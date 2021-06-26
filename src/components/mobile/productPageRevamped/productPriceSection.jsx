import Conditional from 'Components/common/conditional';
import { formatPrice } from 'Utils/gen';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';
import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import fonts from 'Static/typography/fonts';
import colors from 'Static/typography/colors';

const PriceWrapper = styled.div``;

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
		color: ${colors.GREEN_3};
		background-color: ${colors.BACKGROUND_GREEN};
	}
`;

const ProductPriceSection = ({ currency, listingPrice }) => {
	if (!listingPrice) return null;
	const { finalPrice, originalPrice, bestDiscount } = listingPrice;
	return (
		<PriceWrapper>
			<Conditional if={originalPrice > finalPrice}>
				<OriginalPriceText>
					from{' '}
					<span className='original-price'>
						{formatPrice(originalPrice, currency)}
					</span>
				</OriginalPriceText>
			</Conditional>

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
		</PriceWrapper>
	);
};

ProductPriceSection.propTypes = {
	currency: PropTypes.object.isRequired,
	listingPrice: PropTypes.object,
};

export default ProductPriceSection;
