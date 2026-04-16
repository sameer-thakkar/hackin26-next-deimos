import React from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { Button, Text } from '@headout/eevee';
import { token } from '@headout/pixie/tokens';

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
	grid-template-areas: 'name name' 'price price' 'select select' 'desc desc';
	width: ${props => props.desktopCardWidth || 15.5}rem;
	background: ${colors.WHITE};
	border: none;
	border-radius: ${token('radii.radius.12')};
	box-shadow: rgb(226, 226, 226) 0px 0px 0px 1px,
		rgb(226, 226, 226) 0px 2px 6px -2px,
		rgba(226, 226, 226, 0.5) 0px -4px 0px 0px inset;
	cursor: ${({ selected }) => (selected ? 'initial' : 'pointer')};

	@media (max-width: 768px) {
		width: 15.5rem;
	}
`;

const Name = styled.div`
	grid-area: name;
	margin: 1rem;
`;

const Price = styled.div`
	grid-area: price;
	margin-left: 1rem;
	align-self: start;

	${StyledPriceBlock} {
		grid-gap: 0 0.25rem;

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
			padding: 0.125rem 0.25rem;
			border-radius: 0.125rem;
			background: ${token('colors.core.okaygreen.700')};
			color: ${colors.WHITE};
			text-transform: initial;
		}
	}
`;

const ButtonWrapper = styled.div`
	grid-area: select;
	margin: 1rem;
	min-width: 4.6875rem;
	height: 2.0938rem;

	button {
		width: 100%;
	}
`;

const Description = styled.div`
	grid-area: desc;
	margin-top: 1rem;
	padding: 1rem;
	border-top: 1px solid ${colors.GREY.F0};
	border-radius: 0 0 ${token('radii.radius.12')} ${token('radii.radius.12')};

	.desc-list {
		${getFontDetailsByLabel(TYPE_LABELS.LIST_REGULAR)};
		list-style: initial;
		padding-left: 1rem;
	}

	.desc-text {
		white-space: pre-line;
		${getFontDetailsByLabel(TYPE_LABELS.LIST_REGULAR)};
		margin-bottom: 0.5rem;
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

export const ComboVariantCard = ({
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
			<Text
				textStyle='heading.regular'
				color='core.grey.900'
				data-qa-marker={`tour-variant-name-${index + 1}`}
			>
				{name}
			</Text>
		</Name>
		<Price>
			<PriceBlock listingPrice={listingPrice} showSavings />
		</Price>
		<ButtonWrapper>
			<Button
				as={'button'}
				variant={!selected ? 'secondary' : 'tertiary'}
				size='small'
				primaryText={capitalizeFirstLetter(
					selected
						? strings.SELECTED
						: strings.CMN_SELECT.toLowerCase(),
				)}
				icon={
					selected ? (
						<TickSvg
							className='tick-svg'
							width={'0.75rem'}
							height={'0.75rem'}
						/>
					) : null
				}
				data-qa-marker={`tour-CTA-select-${index + 1}`}
				aria-disabled={selected}
			/>
		</ButtonWrapper>
		<Description>
			<ReactMarkdownRenderer markdown={desc} />
		</Description>
	</VariantCardWrapper>
);
