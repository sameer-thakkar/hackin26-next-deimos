/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const BreakupRow = styled.div`
	display: flex;
	justify-content: space-between;
	margin-bottom: 0.625rem;
	cursor: pointer;

	@media (max-width: 768px) {
		margin-bottom: 0.75rem;
	}
`;

export const BreakupLabel = styled.div<{ hasIcon?: boolean }>`
	display: grid;
	grid-template-columns: auto 0.625rem;
	grid-gap: 0.5rem;
	align-items: center;
	color: ${colors.GREY['44']};
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};

	&.tea-green {
		color: ${colors.GREEN_3};
		path {
			fill: ${colors.GREEN_3};
		}
	}

	${({ hasIcon }) =>
		hasIcon
			? `
        display: flex;
        svg {
            height: 1rem;
            width: 1rem;
        }
    `
			: ``};
`;

export const TotalPayableWrapper = styled.div`
	display: grid;
	grid-template-columns: auto auto;
	justify-content: space-between;

	.payable-value {
		display: flex;
		flex-direction: column;
		align-items: flex-end;
		.payable-value-scratch-price {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
			color: ${COLORS.GRAY.G3};
			text-decoration: line-through;
		}
	}
	.payable-title {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
	}

	.payable-value,
	.payable-title {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
	}
`;

export const Separator = styled.div<{ dashed?: boolean; noMargin: boolean }>`
	border-top: 1px ${({ dashed }) => (dashed ? 'dashed' : 'solid')}
		${colors.GREY['E2']};
	margin: ${({ noMargin }) => (noMargin ? `1.5rem 0` : `1.5rem 1.25rem`)};
`;

export const BreakupValue = styled.div`
	color: ${colors.GREY['44']};
	${getFontDetailsByLabel(TYPE_LABELS.TABLE_MEDIUM_HEAVY)};

	&.tea-green {
		color: ${colors.GREEN_3};
	}
`;

export const SavedBooster = styled.div`
	display: grid;
	grid-column-gap: 0.25rem;
	padding: 0.25rem 0.375rem;
	margin-top: 0.3125rem;
	border-radius: 0.125rem;
	background: ${colors.SOOTHING_GREEN};
	width: max-content;
	grid-template-columns: auto auto;
	align-items: center;

	svg {
		height: 0.8125rem;
		width: 0.8125rem;
	}

	span {
		color: ${colors.GREEN_3};
		${getFontDetailsByLabel(TYPE_LABELS.MISC_TAG_REGULAR)};
	}
`;
