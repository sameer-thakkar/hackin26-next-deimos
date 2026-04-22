import React, { useRef } from 'react';
import { useSelector } from 'react-redux';
import dynamic from 'next/dynamic';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import PriceVariesByGroupSize from 'Components/common/priceVariesByGroupSize';

import useOnScreen from 'Hooks/useOnScreen';
import { getLocalisedPrice } from 'Utils/currencyUtils';
import { getCurrentLanguageCode, getSelectedVariantId } from 'Utils/stateUtils';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import TYPE_LABELS from 'Static/typography/labels';

const DiscountTag = dynamic(
	() =>
		import(
			/* webpackChunkName: 'DiscountTag' */ 'Components/common/discountTag'
		),
);

const BasicPriceWrapper = styled.div`
	width: fit-content;
	.from-text {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
		margin-bottom: 0.125rem;
	}
`;

const FromText = styled.div`
	.from-text {
		color: ${colors.GREY['66']};
		display: flex;
		gap: 0.25rem;

		> div {
			margin: 0;
		}
	}
`;

const PriceDiscountWrapper = styled.div`
	display: flex;
	flex-wrap: wrap;
	align-items: center;

	&.no-discount > div {
		margin-bottom: -0.125rem;
	}
`;

const ListingPrice = styled.div`
	overflow: hidden;
	display: flex;
	flex-direction: row;
	align-items: center;
	margin-right: 0.5rem;
`;

const FinalPriceText = styled.div`
	font-family: ${fonts.HALYARD.DISPLAY};
	font-size: 1.5rem;
	font-weight: 500;
	color: ${colors.GREY['44']};
	line-height: 1.65rem;

	.banner-final-price-text {
		font-size: 1.25rem;
	}
`;

const OriginalPriceText = styled.div`
	margin-left: 0.3125rem;
	margin-top: 0.0625rem;
	color: ${colors.GREY['66']};
	font-size: 0.875rem;
	text-decoration: line-through;

	.banner-original-price-text {
		font-size: 0.75rem;
	}
`;

const TourBasicPriceWrapper = ({ product }: any) => {
	const { currency, listingPrice, variants } = product;
	const discountRef = useRef<HTMLDivElement>(null);
	const isDiscountInView = useOnScreen({
		ref: discountRef,
		disconnectAfterOneIntersection: true,
	});

	const { language, selectedVariantId } = useSelector(state => ({
		language: getCurrentLanguageCode(state),
		selectedVariantId: getSelectedVariantId(state, product.id),
	}));

	const { listingPrice: selectedVariantListingPrice } =
		variants?.find((variant: any) => variant?.id === selectedVariantId) ??
		{};

	const {
		finalPrice,
		originalPrice,
		bestDiscount,
		otherPricesExist,
		type: paxProfileType,
	} = selectedVariantListingPrice || listingPrice;
	const isDiscounted = originalPrice > finalPrice;
	const finalPriceClass = isDiscounted ? 'discounted' : 'no-discount';

	return (
		<BasicPriceWrapper className={finalPriceClass}>
			{(otherPricesExist || isDiscounted) && (
				<FromText>
					<LSpan className='from-text'>
						{strings.FROM}
						{isDiscounted && (
							<OriginalPriceText>
								{getLocalisedPrice(
									originalPrice,
									currency,
									language,
								)}
							</OriginalPriceText>
						)}
					</LSpan>
				</FromText>
			)}
			<PriceDiscountWrapper ref={discountRef} className={finalPriceClass}>
				<ListingPrice>
					<FinalPriceText className={finalPriceClass}>
						{getLocalisedPrice(finalPrice, currency, language)}
					</FinalPriceText>
				</ListingPrice>
				<Conditional if={bestDiscount >= 3}>
					<DiscountTag
						discount={strings.formatString(
							strings.OFF_PERCENT,
							bestDiscount,
						)}
						isInView={isDiscountInView}
					/>
				</Conditional>
			</PriceDiscountWrapper>

			<PriceVariesByGroupSize paxProfileType={paxProfileType} />
		</BasicPriceWrapper>
	);
};

export default TourBasicPriceWrapper;
