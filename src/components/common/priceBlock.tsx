import React from 'react';
import Price from './price';
import styled from 'styled-components';
import fonts from 'Static/typography/fonts';
import colors from 'Static/typography/colors';
import Conditional from './conditional';
import { strings } from 'Constants/strings';
import { getSavingsPercent, getSavingsString } from 'Utils/productUtils';

export const StyledPriceBlock = styled.div`
	display: grid;
	grid-template-columns: auto auto;
	justify-content: left;
	grid-row-gap: 0.4em;
	grid-column-gap: 0.8em;
	align-items: end;
	text-transform: uppercase;

	.tour-price {
		grid-column: 1 / 2;
		font-family: ${fonts.GRAPHIK};
		font-style: normal;
		font-weight: ${fonts.FONT_WEIGHT.MEDIUM};
		font-size: 1.6em;
		line-height: 1;
	}

	.tour-scratch-price {
		grid-column: 1 / 3;
		font-family: ${fonts.AVENIR};
		font-style: normal;
		font-weight: normal;
		font-size: 1.2em;
		line-height: 1.1;
		color: ${colors.GREY['66']};
		text-transform: lowercase;

		& > span {
			text-transform: uppercase;
			text-decoration: line-through;
			color: ${colors.GREY['66']};
		}
	}
`;

export const SavedTag = styled.div`
	font-family: ${fonts.AVENIR};
	grid-column: 2 / 3;
	font-weight: 500;
	font-size: 1em;
	line-height: 1.2;
	border-radius: 0.3em;
	color: ${colors.GREY['66']};
	margin-bottom: 0.1em; // hack to align text with price.
`;

const StyledUnavailableTag = styled.div`
	padding: 0.4em 0.8em;
	display: inline-block;
	border-radius: 0.2em;
	text-transform: uppercase;
	background: ${colors.GREY.C4};
	color: ${colors.WHITE};
	font-family: ${fonts.GRAPHIK};
	font-weight: 500;
	font-size: 1em;
	line-height: 1;
`;

const UnavailableTag = () => (
	<StyledUnavailableTag>{strings.CMN_UNAVAILABLE}</StyledUnavailableTag>
);

const PriceBlock = ({
	listingPrice,
	cashback,
	showScratchPrice = true,
	prefix = true,
	showSavings = false,
	hasDf = false,
	saveStringOverride = '',
}: {
	showScratchPrice?: boolean;
	listingPrice: any;
	prefix?: boolean;
	showSavings?: boolean;
	cashback?: string;
	hasDf?: boolean;
	saveStringOverride?: string;
}) => {
	if (!listingPrice && hasDf) return null;

	if (!listingPrice) return <UnavailableTag />;

	const { originalPrice, finalPrice, currencyCode, otherPricesExist } =
		listingPrice || {};
	const savingsPercentage = getSavingsPercent(listingPrice);
	const savings = listingPrice && showSavings ? savingsPercentage : 0;
	const savingsString = getSavingsString(
		savings,
		cashback,
		saveStringOverride,
	);
	const scratchPriceAvailable = originalPrice > finalPrice;

	return (
		<StyledPriceBlock
			itemScope
			itemProp='offers'
			itemType='https://schema.org/Offer'
		>
			<meta itemProp='price' content={finalPrice} />
			<meta itemProp='priceCurrency' content={currencyCode} />
			<span className='tour-scratch-price'>
				{prefix && otherPricesExist ? strings.CMN_FROM + ' ' : ''}
				<Conditional
					if={
						showScratchPrice &&
						scratchPriceAvailable &&
						savingsPercentage >= 3
					}
				>
					<Price currencyCode={currencyCode} amount={originalPrice} />
				</Conditional>
			</span>
			<Price
				className='tour-price'
				currencyCode={currencyCode}
				amount={finalPrice}
			/>
			<Conditional
				if={
					(savingsPercentage >= 3 || savingsString) &&
					showScratchPrice
				}
			>
				<SavedTag>{savingsString}</SavedTag>
			</Conditional>
		</StyledPriceBlock>
	);
};

export default PriceBlock;
