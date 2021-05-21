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
	/* align-items: end; */
	text-transform: uppercase;
	.tour-price {
		grid-column: 1 / 2;
		font-family: ${fonts.HALYARD_TEXT};
		font-style: normal;
		color: ${colors.GREY['66']};
		font-weight: ${fonts.FONT_WEIGHT.MEDIUM};
		font-size: 1.6em;
		line-height: 16px;
		height: 16px;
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
			color: ${colors.GREY['88']};
		}
	}
`;

export const SavedTag = styled.div`
	padding: 0.25rem 0.4rem;
	background-color: ${colors.BACKGROUND_GREEN};

	font-family: ${fonts.HALYARD_TEXT};
	text-transform: capitalize;
	grid-column: 2 / 3;
	font-weight: 500;
	font-size: 1.1em;
	line-height: 12px;
	letter-spacing: 0.02em;
	border-radius: 0.3em;
	color: ${colors.GREEN_3};
	margin-bottom: 0.1em; // hack to align text with price.
`;

const StyledUnavailableTag = styled.div`
	padding: 0.4em 0.8em;
	display: inline-block;
	border-radius: 0.2em;
	text-transform: uppercase;
	background: ${colors.GREY.C4};
	color: ${colors.WHITE};
	font-family: ${fonts.HALYARD_TEXT};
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
	const savings =
		listingPrice && showSavings ? getSavingsPercent(listingPrice) : -1;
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
			<Conditional
				if={(savings > 0 || savingsString) && showScratchPrice}
			>
				<SavedTag>{savingsString}</SavedTag>
			</Conditional>
		</StyledPriceBlock>
	);
};

export default PriceBlock;
