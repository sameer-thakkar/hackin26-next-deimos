import React from 'react';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import Conditional from 'Components/common/conditional';
import Price from 'Components/common/price';

import { getSavingsPercent, getSavingsString } from 'Utils/productUtils';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const StyledPriceBlock = styled.div<{ $isPinnedCard: boolean }>`
	display: grid;
	grid-template-columns: max-content auto;
	justify-content: left;
	grid-row-gap: 0.4rem;
	grid-column-gap: 0.4rem;
	align-items: end;
	text-transform: uppercase;
	margin-right: 1rem;

	.tour-price {
		grid-column: 1 / 2;
		color: ${colors.GREY['66']};
		${({ $isPinnedCard }) =>
			$isPinnedCard
				? getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)
				: getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE_HEAVY)};
	}

	.tour-scratch-price {
		grid-column: 1 / 2;
		color: ${colors.GREY['88']};
		${({ $isPinnedCard }) =>
			$isPinnedCard
				? getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)
				: getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_XS)};
		text-transform: lowercase;

		& > span {
			color: ${colors.GREY['88']};
			${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_XS)};
			text-transform: uppercase;
			text-decoration: line-through;
		}
	}
`;

export const SavedTag = styled.div`
	padding: 0.2rem 0.4rem;
	background-color: ${colors.BACKGROUND_GREEN};
	grid-column: 2 / 3;
	grid-row: 2 / 3;
	border-radius: 0.2em;
	${getFontDetailsByLabel(TYPE_LABELS.MISC_TAG_REGULAR)};
	color: ${colors.GREEN_3};
	text-transform: none;
	text-align: center;
	align-self: center;
`;

const StyledUnavailableTag = styled.div`
	padding: 0.4em 0.8em;
	margin-top: -0.3rem;
	display: inline-block;
	border-radius: 0.2em;
	text-transform: uppercase;
	background: ${colors.GREY.G7};
	color: ${colors.GREY['88']};
	${getFontDetailsByLabel(TYPE_LABELS.MISC_OVERLINE)};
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
	saveStringOverride = '',
	noPriceFallback = null,
	addOfferMetaData = false,
	isPinnedCard = false,
}: {
	showScratchPrice?: boolean;
	listingPrice: any;
	prefix?: boolean;
	showSavings?: boolean;
	cashback?: string;
	saveStringOverride?: string;
	noPriceFallback?: React.Component | null;
	addOfferMetaData?: boolean;
	isPinnedCard: boolean;
}) => {
	if (!listingPrice) return noPriceFallback ?? <UnavailableTag />;

	const { originalPrice, finalPrice, currencyCode, otherPricesExist } =
		listingPrice || {};
	const savingsPercentage = getSavingsPercent({ originalPrice, finalPrice });
	const savings = listingPrice && showSavings ? savingsPercentage : 0;
	const savingsString = getSavingsString(
		savings,
		cashback,
		saveStringOverride,
	);
	const scratchPriceAvailable = originalPrice > finalPrice;
	const getStyledPriceBlockInternalMarkup = () => (
		<>
			<Conditional if={otherPricesExist || scratchPriceAvailable}>
				<span className='tour-scratch-price'>
					{prefix && otherPricesExist ? strings.FROM + ' ' : ''}

					<Conditional
						if={
							showScratchPrice &&
							scratchPriceAvailable &&
							savingsPercentage >= 3
						}
					>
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
				$isPinnedCard={isPinnedCard}
			/>

			<Conditional
				if={
					(savingsPercentage >= 3 || savingsString) &&
					showScratchPrice
				}
			>
				<SavedTag>{savingsString}</SavedTag>
			</Conditional>
		</>
	);
	return addOfferMetaData ? (
		<StyledPriceBlock
			itemScope
			itemProp='offers'
			itemType='https://schema.org/Offer'
			$isPinnedCard={isPinnedCard}
		>
			<meta itemProp='price' content={finalPrice} />
			<meta itemProp='priceCurrency' content={currencyCode} />
			{getStyledPriceBlockInternalMarkup()}
		</StyledPriceBlock>
	) : (
		<StyledPriceBlock $isPinnedCard={isPinnedCard}>
			{getStyledPriceBlockInternalMarkup()}
		</StyledPriceBlock>
	);
};

export default PriceBlock;
