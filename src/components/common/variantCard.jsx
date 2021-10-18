import React from 'react';
import { withRouter } from 'next/router';
import styled from 'styled-components';
import PropTypes from 'prop-types';
import { strings } from 'Constants/strings';
import colors from 'Static/typography/colors';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import { TickSvg } from 'Assets/svg/productPage';
import Conditional from 'Components/common/conditional';
import withAmp from 'HOC/withAmp';
import { getBookingFlowUrl } from 'Utils/bookingFlowUtils';
import { BOOKING_FLOW_STAGE } from 'Constants/constants';
import { getFontDetailsByLabel } from '@headout/aer';
import TYPE_LABELS from 'Static/typography/labels';
import PriceBlock, { StyledPriceBlock, SavedTag } from './priceBlock';

const VariantCardWrapper = styled.div`
	display: grid;
	grid-template-rows: repeat(3, max-content) auto;
	grid-template-columns: 1fr auto;
	grid-template-areas: 'name name' 'from-price select' 'price select' 'desc desc';
	width: ${props => props.desktopCardWidth || 26}rem;
	min-width: ${props => props.desktopCardWidth || 26}rem;
	background: #ffffff;
	border: 1px solid ${colors.GREY.E2};
	border-radius: 7px;
	cursor: ${({ selected }) => (selected ? 'initial' : 'pointer')};

	${({ isAmp }) => (isAmp ? 'text-decoration: none; color: inherit;' : '')};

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
		props.selected ? colors.PURPS_LEVEL_10 : colors.WHITE};
	min-width: 7.5rem;
	height: 3.35rem;
	text-align: center;
	transition: all 0.3s ease-in-out;

	.select-text {
		display: ${props => (props.selected ? 'none' : 'initial')};
		color: ${colors.PURPS};
		${getFontDetailsByLabel(TYPE_LABELS.BUTTON_SMALL)};
		text-transform: capitalize;
	}

	.tick-svg {
		width: 2rem;
		height: 1rem;
		display: ${props => (props.selected ? 'initial' : 'none')};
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

const formatDescription = desc =>
	desc?.includes('- ') ? (
		<ul className='desc-list'>
			{desc.split('- ').map(line => (
				<Conditional key={line} if={line}>
					<li className='desc-text'>{line}</li>
				</Conditional>
			))}
		</ul>
	) : (
		<LSpan className='desc-text'>{desc}</LSpan>
	);

const VariantCard = ({
	variantId,
	handleClick,
	selected,
	name,
	desc,
	desktopCardWidth,
	cardMargin,
	amp = false,
	router,
	listingPrice,
}) => {
	const {
		query: { id },
	} = router;

	return (
		<VariantCardWrapper
			className='variant-card'
			desktopCardWidth={desktopCardWidth}
			cardMargin={cardMargin}
			onClick={() => handleClick(variantId)}
			selected={selected}
			{...(amp && {
				as: 'a',
				href: getBookingFlowUrl({
					variantId,
					id,
					stage: BOOKING_FLOW_STAGE.SELECT,
				}),
				isAmp: amp,
			})}
		>
			<Name>
				<span className='name-text'>{name}</span>
			</Name>
			<Price>
				<PriceBlock
					listingPrice={listingPrice}
					showSavings
					saveStringOverride={strings.SAVE_PERCENT}
				/>
			</Price>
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

VariantCard.propTypes = {
	variantId: PropTypes.string.isRequired,
	handleClick: PropTypes.func.isRequired,
	name: PropTypes.string.isRequired,
	listingPrice: PropTypes.object.isRequired,
	desc: PropTypes.string.isRequired,
	desktopCardWidth: PropTypes.number.isRequired,
	cardMargin: PropTypes.number.isRequired,
};

export default withRouter(withAmp(VariantCard));
