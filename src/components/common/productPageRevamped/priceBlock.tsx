import Price from '../price';
import styled from 'styled-components';
import fonts from 'Static/typography/fonts';
import colors from 'Static/typography/colors';
import Conditional from '../conditional';
import { strings } from 'Constants/strings';
import { getSavingsPercent, getSavingsString } from 'Utils/productUtils';

export const StyledPriceBlock = styled.div`
	display: grid;
	grid-template-columns: auto auto;
	justify-content: left;
	grid-row-gap: 0.4em;
	grid-column-gap: 0.8em;
	text-transform: uppercase;

	.tour-price {
		grid-column: 1 / 2;
		font-family: ${fonts.HALYARD.TEXT};
		font-style: normal;
		color: ${colors.GREY['66']};
		font-weight: ${fonts.FONT_WEIGHT.MEDIUM};
		font-size: 1.6em;
		line-height: 16px;
		height: 16px;
	}

	.tour-scratch-price {
		grid-column: 1 / 3;
		font-family: ${fonts.HALYARD.TEXT};
		font-style: normal;
		font-weight: normal;
		font-size: 1.2em;
		line-height: 1.1;
		color: ${colors.GREY['66']};
		text-transform: lowercase;

		& > span {
			text-transform: uppercase;
			text-decoration: line-through;
			color: ${colors.GREY['88']};
		}
	}
`;

export const SavedTag = styled.div`
	padding: 0.2rem 0.4rem 0.25rem;
	background-color: ${colors.BACKGROUND_GREEN};

	font-family: ${fonts.HALYARD.TEXT};
	font-weight: ${fonts.FONT_WEIGHT.NORMAL};
	text-transform: capitalize;
	grid-column: 2 / 3;
	line-height: 12px;
	letter-spacing: 0.02em;
	border-radius: 0.3em;
	color: ${colors.GREEN_3};
`;

const StyledUnavailableTag = styled.div`
	padding: 0.4em 0.8em;
	display: inline-block;
	border-radius: 0.2em;
	text-transform: uppercase;
	background: ${colors.GREY.C4};
	color: ${colors.WHITE};
	font-family: ${fonts.HALYARD.TEXT};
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
}: {
	showScratchPrice?: boolean;
	listingPrice: any;
	prefix?: boolean;
	showSavings?: boolean;
	cashback?: string;
	hasDf?: boolean;
}) => {
	if (!listingPrice && hasDf) return null;
	if (!listingPrice) return <UnavailableTag />;
	const { originalPrice, finalPrice, currencyCode, otherPricesExist } =
		listingPrice || {};
	const savingsPercentage = getSavingsPercent({ originalPrice, finalPrice });
	const savings = listingPrice && showSavings ? savingsPercentage : 0;
	const savingsString = getSavingsString(savings, cashback);
	const scratchPriceAvailable = originalPrice > finalPrice;

	return (
		<StyledPriceBlock
			itemScope
			itemProp='offers'
			itemType='https://schema.org/Offer'
		>
			<meta itemProp='price' content={finalPrice} />
			<meta itemProp='priceCurrency' content={currencyCode} />
			<Conditional if={otherPricesExist || scratchPriceAvailable}>
				<span className='tour-scratch-price'>
					{prefix ? strings.CMN_FROM + ' ' : ''}
					<Conditional if={showScratchPrice && scratchPriceAvailable}>
						<Price
							currencyCode={currencyCode}
							amount={originalPrice}
						/>
					</Conditional>
				</span>
			</Conditional>
			<Price
				className='tour-price'
				currencyCode={currencyCode}
				amount={finalPrice}
			/>
			<Conditional if={savingsString && showScratchPrice}>
				<SavedTag>{savingsString}</SavedTag>
			</Conditional>
		</StyledPriceBlock>
	);
};

export default PriceBlock;
