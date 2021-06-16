/* Node Dependencies */
import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import LSpan from 'Components/common/localizedTags/localizedSpan';
/* Constants */
import { strings } from 'Constants/strings';
/* Utilities */
import { formatPrice } from 'Utils/gen';
import { CurrencyTeaseSvg } from 'Assets/svg/productPage';
import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';

const BasicPriceWrapper = styled.div`
	.banner-from-text {
		color: ${colors.GREY['66']};
		font-size: 1.2em;
		line-height: 1.6em;
	}
`;

const FromText = styled.div`
	.from-text {
		font-size: 1.2rem;
		color: ${colors.GREY['66']};
		line-height: 1.6em;
	}
`;

const PriceDiscountWrapper = styled.div`
	display: flex;
	flex-wrap: wrap;
`;

const ListingPrice = styled.div`
	overflow: hidden;
	display: flex;
	flex-direction: row;
	align-items: center;
	margin-right: 1.2em;
	margin-bottom: 0.4rem;
`;

const FinalPriceText = styled.div`
	font-family: ${fonts.HALYARD_DISPLAY};
	font-size: 2.4rem;
	font-weight: 500;
	color: ${colors.GREY['44']};

	.banner-final-price-text {
		font-size: 2em;
	}
`;

const OriginalPriceText = styled.div`
	margin-left: 0.5em;
	margin-top: 0.1em;
	color: ${colors.GREY['66']};
	font-size: 1.4rem;
	text-decoration: line-through;

	.banner-original-price-text {
		font-size: 1.2em;
	}
`;

const ListingCTA = styled.div`
	background-color: ${colors.BACKGROUND_GREEN};
	overflow: auto;
	color: ${colors.GREEN_3};
	display: flex;
	align-self: center;
	text-align: left;
	border-radius: 0.2em;
	padding: 0.4em 0.6em;
	width: fit-content;

	.discount-percentage {
		color: ${colors.GREEN_3};
		font-weight: 400;
		font-size: 1.3em;
		line-height: 1.2em;

		svg {
			float: left;
			margin-right: 0.4rem;
			width: 1.3em;
			height: 1.3em;
		}
	}
`;

const TourBasicPriceWrapper = ({
	product,
	isDiscountedFutures,
	isDiscountedFuturesBanner,
}) => {
	const { currency, listingPrice, discountedFuturesListingPrice } = product;
	const pricingObject = isDiscountedFutures
		? discountedFuturesListingPrice
		: listingPrice;
	const {
		finalPrice,
		originalPrice,
		bestDiscount,
		otherPricesExist,
	} = pricingObject;
	return (
		<BasicPriceWrapper>
			{otherPricesExist && (
				<FromText>
					<LSpan className={`from-text`}>{strings.BBC_FROM}</LSpan>
				</FromText>
			)}
			<PriceDiscountWrapper>
				<ListingPrice>
					<FinalPriceText>
						{formatPrice(finalPrice, currency)}
					</FinalPriceText>
					{originalPrice > finalPrice && (
						<OriginalPriceText>
							{formatPrice(originalPrice, currency)}
						</OriginalPriceText>
					)}
				</ListingPrice>
				{bestDiscount >= 3 && !isDiscountedFuturesBanner && (
					<ListingCTA>
						<LSpan className='discount-percentage'>
							{strings.formatString(
								strings.BBC_SAVE_DISCOUNT,
								bestDiscount,
							)}
							<CurrencyTeaseSvg />
						</LSpan>
					</ListingCTA>
				)}
			</PriceDiscountWrapper>
		</BasicPriceWrapper>
	);
};

TourBasicPriceWrapper.propTypes = {
	product: PropTypes.object,
	isDiscountedFutures: PropTypes.bool,
	isDiscountedFuturesBanner: PropTypes.bool,
};

export default TourBasicPriceWrapper;
