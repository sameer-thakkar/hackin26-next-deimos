import React from 'react';
import { BaseRouter } from 'next/dist/shared/lib/router/router';
import { withRouter } from 'next/router';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';

import { TickSvg } from 'Assets/svg/productPage';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import PriceBlock, { SavedTag, StyledPriceBlock } from './priceBlock';

const VariantCardWrapper = styled.div<{ selected?: boolean }>`
	display: grid;
	grid-template-rows: repeat(3, max-content) auto;
	grid-template-columns: 1fr auto;
	grid-template-areas: 'name name' 'from-price select' 'price select' 'desc desc';
	width: ${props => (props as any).desktopCardWidth || 26}rem;
	min-width: ${props => (props as any).desktopCardWidth || 26}rem;
	background: #ffffff;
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

const From = styled.div`
	grid-area: from-price;
	margin-left: 1.6rem;
	align-self: end;

	.from-text {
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

const Button = styled.div`
	grid-area: select;
	justify-self: end;
	align-self: end;
	padding: 0.8rem 1.6rem;
	border: 1px solid ${colors.PURPS};
	border-radius: 4px;
	margin: 0 1.6rem 0 0;
	background-color: ${props =>
		(props as any).selected ? colors.PURPS_LEVEL[10] : colors.WHITE};
	min-width: 7.5rem;
	height: 3.35rem;
	text-align: center;
	transition: all 0.3s ease-in-out;

	.select-text {
		display: ${props => ((props as any).selected ? 'none' : 'initial')};
		color: ${colors.PURPS};
		${getFontDetailsByLabel(TYPE_LABELS.BUTTON_SMALL)};
		text-transform: capitalize;
	}

	.tick-svg {
		width: 2rem;
		height: 1rem;
		display: ${props => ((props as any).selected ? 'initial' : 'none')};
	}

	&:hover {
		box-shadow: 0px 8px 15px rgba(128, 0, 255, 0.3);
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

const formatDescription = (desc: any) =>
	desc?.includes('- ') ? (
		<ul className='desc-list'>
			{desc.split('- ').map((line: any) => (
				<Conditional key={line} if={line}>
					<li className='desc-text'>{line}</li>
				</Conditional>
			))}
		</ul>
	) : (
		<LSpan className='desc-text'>{desc}</LSpan>
	);

type VariantCardProps = {
	variantId: string;
	handleClick: (...args: any[]) => any;
	name: string;
	listingPrice: any;
	desc: string;
	desktopCardWidth: number;
	cardMargin: number;
	selected: boolean;
	router: BaseRouter;
};

const VariantCard = ({
	variantId,
	handleClick,
	selected,
	name,
	desc,
	desktopCardWidth,
	cardMargin,
	router,
	listingPrice,
}: VariantCardProps) => {
	const {
		query: { id },
	} = router;

	return (
		<VariantCardWrapper
			className='variant-card'
			// @ts-expect-error TS(2769): No overload matches this call.
			desktopCardWidth={desktopCardWidth}
			cardMargin={cardMargin}
			onClick={() => handleClick(variantId)}
			selected={selected}
		>
			<Name>
				<span className='name-text'>{name}</span>
			</Name>
			<Price>
				{/* @ts-expect-error TS(2786): 'PriceBlock' cannot be used as a JSX component. */}
				<PriceBlock
					listingPrice={listingPrice}
					showSavings
					saveStringOverride={strings.SAVE_PERCENT}
				/>
			</Price>
			{/* @ts-expect-error TS(2769): No overload matches this call. */}
			<Button selected={selected}>
				<LSpan className='select-text'>
					{strings.CMN_SELECT.toLowerCase()}
				</LSpan>
				<TickSvg className='tick-svg' />
			</Button>
			<Description>{formatDescription(desc)}</Description>
		</VariantCardWrapper>
	);
};

// @ts-expect-error TS(2345): Argument of type '({ variantId, handleClick, selec... Remove this comment to see the full error message
export default withRouter(VariantCard);
