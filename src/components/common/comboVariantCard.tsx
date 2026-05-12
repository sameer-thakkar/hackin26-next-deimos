import React from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { Button } from '@headout/eevee';

import { TickSvg } from 'Assets/svg/productPage';

import { capitalizeFirstLetter } from 'Utils/stringUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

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
	width: ${props => props.desktopCardWidth || 16.25}rem;
	background: ${colors.WHITE};
	border: 1px solid ${colors.GREY.E2};
	border-radius: 7px;
	cursor: ${({ selected }) => (selected ? 'initial' : 'pointer')};

	@media (max-width: 768px) {
		width: 15.5rem;
	}
`;

const Name = styled.div`
	grid-area: name;
	margin: 1rem;

	.name-text {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)}
	}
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
			background: ${colors.GREEN};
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
	border-radius: 0 0 7px 7px;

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
}: VariantCardProps) => {
	const intl = useIntlAdapter();

	return (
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
				<PriceBlock listingPrice={listingPrice} showSavings />
			</Price>
			<ButtonWrapper>
				<Button
					as={'button'}
					variant={!selected ? 'secondary' : 'tertiary'}
					size='small'
					primaryText={capitalizeFirstLetter(
						selected
							? intl.t('SELECTED')
							: intl.t('CMN_SELECT').toLowerCase(),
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
};
