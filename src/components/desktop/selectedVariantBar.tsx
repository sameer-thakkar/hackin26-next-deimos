import React from 'react';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';

import { formatPrice } from 'Utils/gen';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const BarWrapper = styled.div`
	background-color: ${colors.WHITE};
	width: 100%;
	position: fixed;
	align-items: center;
	bottom: 0;
	z-index: 999;
	box-shadow: 0px -4px 12px rgba(0, 0, 0, 0.08);
`;

const BarContent = styled.div`
	display: grid;
	grid-template-columns: max-content auto max-content;
	grid-template-areas: 'name price cta' 'name price cta';
	max-width: 120rem;
	min-width: 100rem;
	margin: 0 auto;
	padding: 2.4rem 0;

	/* vertical line separator b/w title, price */
	&::after {
		content: '';
		display: block;
		height: 100%;
		width: 1px;
		grid-column: 2;
		grid-row: 1 / 3;
		background: ${colors.GREY['C4']};
	}
`;

const Name = styled.div`
	grid-area: name;
	justify-self: end;
	align-self: center;
	padding: 0 2rem 0 0;
	max-width: 40rem;

	.name-text {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		color: ${colors.GREY['44']};
	}
`;

const Price = styled.div`
	grid-area: price;
	display: flex;
	flex-direction: column;
	margin-left: 2rem;
	align-self: center;
	justify-self: start;

	.from-text {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
		color: ${colors.GREY['88']};
	}

	.price-text {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		color: ${colors.GREY['44']};
	}
`;

const Button = styled.div`
	grid-area: cta;
	padding: 1.2rem 8rem;
	align-self: center;
	text-align: center;
	background-color: ${colors.PURPS};
	border-radius: 0.8rem;
	height: fit-content;
	cursor: pointer;

	.button-text {
		color: ${colors.WHITE};
		${getFontDetailsByLabel(TYPE_LABELS.BUTTON_BIG)};
	}
`;

type Props = {
	selectedVariantId?: number;
	product: any;
	onClick: (...args: any[]) => any;
};

const SelectedVariantBar = ({ selectedVariantId, product, onClick }: Props) => {
	const { variants, currency } = product;
	const variantDetails = variants.find(
		(variant: any) => variant?.id === selectedVariantId,
	);
	if (!variantDetails) return null;
	const { name, listingPrice } = variantDetails;
	if (!listingPrice) return null;
	const { finalPrice, otherPriceExist } = listingPrice;
	const price = formatPrice(finalPrice, currency);

	return (
		<BarWrapper>
			<BarContent>
				<Name>
					<span className='name-text'>{name}</span>
				</Name>
				<Price>
					<Conditional if={otherPriceExist}>
						<LSpan className='from-text'>{strings.FROM}</LSpan>
					</Conditional>
					<span className='price-text'>{price}</span>
				</Price>
				<Button onClick={onClick}>
					<LSpan className='button-text'>
						{strings.CBB_CHECK_AVAIL}
					</LSpan>
				</Button>
			</BarContent>
		</BarWrapper>
	);
};

export default SelectedVariantBar;
