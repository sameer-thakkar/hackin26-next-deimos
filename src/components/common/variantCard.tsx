import React from 'react';
import styled from 'styled-components';

import Button from '@headout/aer/src/atoms/Button';
import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import { TickSvg } from 'Assets/svg/productPage';

import { capitalizeFirstLetter } from 'Utils/stringUtils';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import PriceBlock, { SavedTag, StyledPriceBlock } from './priceBlock';
import { ReactMarkdownRenderer } from './reactMarkdownRenderer';

const VariantCardWrapper = styled.div<{
	selected?: boolean;
	desktopCardWidth?: number;
	cardMargin?: number;
}>`
	display: grid;
	grid-template-rows: repeat(3, max-content) auto;
	grid-template-columns: 1fr auto;
	grid-template-areas: 'name name' 'from-price select' 'price select' 'desc desc';
	width: ${props => props.desktopCardWidth || 26}rem;
	min-width: ${props => props.desktopCardWidth || 26}rem;
	background: ${colors.WHITE};
	border: 1px solid ${colors.GREY.E2};
	border-radius: 7px;
	cursor: ${({ selected }) => (selected ? 'initial' : 'pointer')};

	@media (max-width: 768px) {
		min-width: 24.8rem;
		width: 24.8rem;
	}
`;

const Name = styled.div`
	grid-area: name;
	margin: 1.6rem;

	.name-text {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)}
	}
`;

const Price = styled.div`
	grid-area: price;
	margin-left: 1.6rem;
	align-self: start;

	${StyledPriceBlock} {
		grid-gap: 0;
		grid-column-gap: 0.4rem;

		.tour-scratch-price {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_XS)};
			color: ${colors.GREY['88']};

			span {
				color: ${colors.GREY['88']};
			}
		}

		.tour-price {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)};
			color: ${colors.GREY['44']};
		}

		${SavedTag} {
			${getFontDetailsByLabel(TYPE_LABELS.MISC_BADGE_SMALL)};
			padding: 0.2rem 0.4rem;
			border-radius: 0.2rem;
			background: ${colors.SOOTHING_GREEN};
			color: ${colors.GREEN_3};
			text-transform: initial;
		}
	}
`;

const ButtonWrapper = styled.div`
	grid-area: select;
	margin: 0 1.6rem 0 0;
	min-width: 7.5rem;
	height: 3.35rem;

	.tick-svg {
		width: 2rem;
		height: 1rem;
	}
`;

const Description = styled.div`
	grid-area: desc;
	margin-top: 1.6rem;
	padding: 1.6rem;
	border-top: 1px solid ${colors.GREY.F0};
	border-radius: 0 0 7px 7px;

	.desc-list {
		${getFontDetailsByLabel(TYPE_LABELS.LIST_REGULAR)};
		list-style: initial;
		padding-left: 1.6rem;
	}

	.desc-text {
		white-space: pre-line;
		${getFontDetailsByLabel(TYPE_LABELS.LIST_REGULAR)};
		margin-bottom: 0.8rem;
		color: ${colors.GREY['44']};
	}
`;

type VariantCardProps = {
	variantId: string;
	handleClick: (...args: any[]) => any;
	name: string;
	listingPrice: any;
	desc: string;
	desktopCardWidth: number;
	cardMargin: number;
	selected: boolean;
	index: number;
};

const VariantCard = ({
	variantId,
	handleClick,
	selected,
	name,
	desc,
	desktopCardWidth,
	cardMargin,
	listingPrice,
	index,
}: VariantCardProps) => (
	<VariantCardWrapper
		className='variant-card'
		desktopCardWidth={desktopCardWidth}
		cardMargin={cardMargin}
		onClick={() => handleClick(variantId)}
		selected={selected}
		data-qa-marker={`tour-variant-card-${index + 1}`}
	>
		<Name>
			<span
				className='name-text'
				data-qa-marker={`tour-variant-name-${index + 1}`}
			>
				{name}
			</span>
		</Name>
		<Price>
			<PriceBlock
				listingPrice={listingPrice}
				showSavings
				saveStringOverride={strings.SAVE_PERCENT}
			/>
		</Price>
		<ButtonWrapper>
			<Button
				color='purps'
				variant={!selected ? 'secondary' : 'tertiary'}
				size='small'
				text={capitalizeFirstLetter(
					!selected && strings.CMN_SELECT.toLowerCase(),
				)}
				icon={selected && <TickSvg className='tick-svg' />}
				data-qa-marker={`tour-CTA-select-${index + 1}`}
				aria-disabled={selected}
			/>
		</ButtonWrapper>
		<Description>
			<ReactMarkdownRenderer markdown={desc} />
		</Description>
	</VariantCardWrapper>
);

export default VariantCard;
