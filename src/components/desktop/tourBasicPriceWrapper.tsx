import React from 'react';
import styled from 'styled-components';

import { getFontDetailsByLabel } from '@headout/aer';

import LSpan from 'Components/common/localizedTags/localizedSpan';

import { CurrencyTeaseSvg } from 'Assets/svg/productPage';

import { formatPrice } from 'Utils/gen';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import TYPE_LABELS from 'Static/typography/labels';

const BasicPriceWrapper = styled.div`
	.from-text {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE)};
		font-size: 2.4rem;
		line-height: 2.8rem;
		text-transform: capitalize;
	}

	&.discounted {
		.from-text {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
			font-size: 1.4rem;
		}
	}

	&.no-discount {
		display: flex;
		align-items: center;
		gap: 0.6rem;

		.from-text {
			text-transform: lowercase;
		}
	}
`;

const FromText = styled.div<{ $isRedesigned?: boolean }>`
	.from-text {
		color: ${colors.GREY['66']};
		${({ $isRedesigned }) =>
			!$isRedesigned &&
			`${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
			text-transform: lowercase;
			`}
		display: flex;
		gap: 0.4rem;

		> div {
			margin: 0;
		}
	}
`;

const PriceDiscountWrapper = styled.div`
	display: flex;
	flex-wrap: wrap;

	&.no-discount > div {
		margin-bottom: -0.2rem;
	}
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
	font-family: ${fonts.HALYARD.DISPLAY};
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

const TourBasicPriceWrapper = ({ product, isRedesignedExperiment }: any) => {
	const { currency, listingPrice } = product;
	const { finalPrice, originalPrice, bestDiscount, otherPricesExist } =
		listingPrice;
	const isDiscounted = originalPrice > finalPrice;
	const finalPriceClass = isDiscounted ? 'discounted' : 'no-discount';

	return (
		<BasicPriceWrapper
			className={isRedesignedExperiment && finalPriceClass}
		>
			{(otherPricesExist || isDiscounted) && (
				<FromText $isRedesigned={isRedesignedExperiment}>
					<LSpan className='from-text'>
						{strings.FROM}
						{isRedesignedExperiment && isDiscounted && (
							<OriginalPriceText>
								{formatPrice(originalPrice, currency)}
							</OriginalPriceText>
						)}
					</LSpan>
				</FromText>
			)}

			<PriceDiscountWrapper className={finalPriceClass}>
				<ListingPrice>
					<FinalPriceText className={finalPriceClass}>
						{formatPrice(finalPrice, currency)}
					</FinalPriceText>
					{isDiscounted && !isRedesignedExperiment && (
						<OriginalPriceText>
							{formatPrice(originalPrice, currency)}
						</OriginalPriceText>
					)}
				</ListingPrice>
				{bestDiscount >= 3 && (
					<ListingCTA>
						<LSpan className='discount-percentage'>
							{strings.formatString(
								strings.BBC_SAVE_DISCOUNT,
								bestDiscount,
							)}
							<CurrencyTeaseSvg
								role='presentation'
								aria-hidden='true'
							/>
						</LSpan>
					</ListingCTA>
				)}
			</PriceDiscountWrapper>
		</BasicPriceWrapper>
	);
};

export default TourBasicPriceWrapper;
