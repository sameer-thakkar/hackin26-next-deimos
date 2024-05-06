import styled, { keyframes } from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const BOTTOM_BAR_Z_INDEX = 100;

export const slideUpAnimation = keyframes`
  from {
    transform: translateY(100%);
  }
  to {
    transform: translateY(0);
  }
`;

export const StyledBottomBar = styled.div<{
	$hideSelectionDetails?: boolean;
	$isExperimentalCard?: boolean;
	$showCard?: boolean;
}>`
	width: 100%;
	border-radius: 0.1rem;
	background-color: ${colors.WHITE};
	box-shadow: 0 -0.2rem 0.6rem rgba(0, 0, 0, 0.08);
	position: fixed;
	flex-direction: row;
	bottom: 0;
	left: 0;
	padding: 1.4rem 2.4rem;
	padding: ${({ $isExperimentalCard }) =>
		$isExperimentalCard ? '1.4rem 1.6rem' : '1.4rem 2.4rem'};
	align-items: center;
	display: ${({ $hideSelectionDetails }) =>
		!$hideSelectionDetails ? 'grid' : ''};
	grid-column-gap: 1.6rem;
	grid-template-columns: 1fr 1fr;
	justify-content: space-between;
	transform: translateY(${({ $showCard }) => (!$showCard ? '100%' : '0')});
	transition: transform 300ms cubic-bezier(0.7, 0, 0.3, 1);
	&.bottom-bar-show {
		z-index: ${BOTTOM_BAR_Z_INDEX};
	}

	.info {
		display: flex;
		flex-direction: column;
		row-gap: 0.4rem;
		flex: 1;
	}

	.tour {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)};
		text-align: left;
		color: ${colors.GREY_DS.G2};
		-webkit-box-orient: vertical;
		display: inline;
		-webkit-line-clamp: 1;
		text-overflow: ellipsis;
		overflow: hidden;
		display: -webkit-box;
	}

	.date-time {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
		color: ${colors.GREY_DS.G3};
	}
`;

export const ButtonWrapper = styled.div<{
	$hideSelectionDetails?: boolean;
	$isExperimentalCard?: boolean;
}>`
	width: ${({ $hideSelectionDetails }) =>
		!$hideSelectionDetails ? '16.3rem' : '100%'};
	height: 4.4rem;
	${({ $isExperimentalCard }) =>
		$isExperimentalCard ? 'margin-left: auto;' : ''}
`;

export const PriceWrapper = styled.div`
	display: flex;
	align-items: center;
	justify-content: space-between;
	width: 100%;
	margin-bottom: 1.6rem;
	.payable-value,
	.payable-title {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
	}
`;
