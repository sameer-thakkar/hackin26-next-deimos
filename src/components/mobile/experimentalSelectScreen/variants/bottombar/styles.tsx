/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const BOTTOM_BAR_Z_INDEX = 100;

export const StyledBottomBar = styled.div<{
	$hideSelectionDetails?: boolean;
	$isExperimentalCard?: boolean;
	$showCard?: boolean;
}>`
	width: 100%;
	border-radius: 0.0625rem;
	background-color: ${colors.WHITE};
	box-shadow: 0 -0.125rem 0.375rem rgba(0, 0, 0, 0.08);
	position: fixed;
	bottom: 0;
	left: 0;
	gap: 1.25rem;
	padding: 0.875rem 1rem;
	align-items: center;
	display: flex;

	justify-content: space-between;
	// transform: translateY(${({ $showCard }) => (!$showCard ? '100%' : '0')});
	// transition: transform 300ms cubic-bezier(0.7, 0, 0.3, 1);

	&.bottom-bar-show {
		z-index: ${BOTTOM_BAR_Z_INDEX};
	}

	.info {
		display: flex;
		flex-direction: column;
		row-gap: 0.25rem;
		flex: 1;
	}

	.tour {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)};
		text-align: left;
		color: ${colors.GREY[44]};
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
		!$hideSelectionDetails ? '10.1875rem' : '100%'};
	height: 2.75rem;
	${({ $isExperimentalCard }) =>
		$isExperimentalCard ? 'margin-left: auto;' : ''}
`;

export const PriceWrapper = styled.div`
	display: flex;
	align-items: center;
	justify-content: space-between;
	width: 100%;
	margin-bottom: 1rem;
	.payable-value,
	.payable-title {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
	}
`;
