import type { ReactNode } from 'react';
import React from 'react';
import dynamic from 'next/dynamic';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { css } from '@headout/pixie/css';
import { token } from '@headout/pixie/tokens';

import Conditional from 'Components/common/conditional';
import Price from 'Components/common/price';
import PriceVariesByGroupSize from 'Components/common/priceVariesByGroupSize';
import RenderOneOf from 'Components/common/renderOneOf';

import {
	getProductDiscountString,
	getSavingsPercent,
} from 'Utils/productUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const DiscountTag = dynamic(
	() =>
		import(
			/* webpackChunkName: 'DiscountTag' */
			'Components/common/discountTag'
		),
);

export const StyledPriceBlock = styled.div<{ $isPinnedCard: boolean }>`
	display: grid;
	grid-template-areas: 'scratch scratch' 'price saved';
	justify-content: left;
	grid-row-gap: 0.25rem;
	grid-column-gap: 0.25rem;
	align-items: center;
	text-transform: uppercase;
	margin-right: 0.625rem;

	.tour-price {
		grid-area: price;
		color: ${token('colors.core.grey.900')};
		margin-right: 0.125rem;
		${({ $isPinnedCard }) =>
			$isPinnedCard
				? getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)
				: getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE_HEAVY)};
	}

	.tour-scratch-price {
		grid-area: scratch;
		color: ${colors.GREY['66']};
		${({ $isPinnedCard }) =>
			$isPinnedCard
				? getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)
				: getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_XS)};
		text-transform: lowercase;

		& > span {
			color: ${colors.GREY['66']};
			${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_XS)};
			text-transform: uppercase;
			text-decoration: line-through;
		}
	}
`;

export const SavedTag = styled.div`
	padding: 0.125rem 0.375rem 0.1875rem 0.25rem;
	color: ${colors.WHITE};
	border-radius: 0.25rem;
	letter-spacing: 0.0125rem;
	${getFontDetailsByLabel(TYPE_LABELS.MISC_TAG_REGULAR)};
	background-color: ${token('colors.core.okaygreen.700')};
	text-transform: none;
	text-align: center;
`;

const StyledUnavailableTag = styled.div`
	padding: 0.25rem 0.5rem;
	margin-top: -0.1875rem;
	display: inline-block;
	border-radius: 0.125rem;
	text-transform: uppercase;
	background: ${colors.GREY.G7};
	color: ${colors.GREY['66']};
	${getFontDetailsByLabel(TYPE_LABELS.MISC_OVERLINE)};
`;

const UnavailableTag = () => (
	<StyledUnavailableTag>
		{useIntlAdapter().t('CMN_UNAVAILABLE')}
	</StyledUnavailableTag>
);

const fitContentStyle = css({ width: 'fit-content' });

type PriceBlockProps = {
	showScratchPrice?: boolean;
	listingPrice: any;
	prefix?: boolean;
	showSavings?: boolean;
	noPriceFallback?: ReactNode | null;
	addOfferMetaData?: boolean;
	isPinnedCard?: boolean;
	showBestDiscount?: boolean;
};

const PriceBlock = ({
	listingPrice,
	showScratchPrice = true,
	prefix = true,
	showSavings = false,
	noPriceFallback = null,
	addOfferMetaData = false,
	isPinnedCard = false,
	showBestDiscount = false,
}: PriceBlockProps) => {
	const intl = useIntlAdapter();
	if (!listingPrice)
		return noPriceFallback ? <>{noPriceFallback}</> : <UnavailableTag />;

	const {
		originalPrice,
		finalPrice,
		bestDiscount,
		currencyCode,
		otherPricesExist,
		type: paxProfileType,
	} = listingPrice || {};

	const savingsPercentage = showBestDiscount
		? bestDiscount
		: getSavingsPercent({ originalPrice, finalPrice });

	const savings = listingPrice && showSavings ? savingsPercentage : 0;
	const savingsString = getProductDiscountString(savings, intl);
	const scratchPriceAvailable = originalPrice > finalPrice;
	const getStyledPriceBlockInternalMarkup = () => (
		<>
			<Conditional if={otherPricesExist || scratchPriceAvailable}>
				<div
					data-qa-marker='qaid-product-card-scratch-price'
					className='tour-scratch-price'
				>
					{prefix && otherPricesExist ? intl.t('FROM') + ' ' : ''}

					<Conditional if={showScratchPrice && scratchPriceAvailable}>
						<Price
							currencyCode={currencyCode}
							amount={originalPrice}
						/>
					</Conditional>
				</div>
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
				<DiscountTag discount={savingsString} />
			</Conditional>
		</>
	);

	return (
		<div className={fitContentStyle}>
			<RenderOneOf
				positionalConditions={[addOfferMetaData, !addOfferMetaData]}
			>
				<StyledPriceBlock
					itemScope
					itemProp='offers'
					itemType='https://schema.org/Offer'
					$isPinnedCard={isPinnedCard}
					className='price-block-container'
				>
					<meta itemProp='price' content={finalPrice} />
					<meta itemProp='priceCurrency' content={currencyCode} />
					{getStyledPriceBlockInternalMarkup()}
				</StyledPriceBlock>
				<StyledPriceBlock
					className='price-block-container'
					$isPinnedCard={isPinnedCard}
				>
					{getStyledPriceBlockInternalMarkup()}
				</StyledPriceBlock>
			</RenderOneOf>
			<PriceVariesByGroupSize paxProfileType={paxProfileType} />
		</div>
	);
};

export default PriceBlock;
