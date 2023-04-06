import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const BreakupRow = styled.div`
	display: flex;
	justify-content: space-between;
	margin-bottom: 1rem;
	cursor: pointer;

	@media (max-width: 768px) {
		margin-bottom: 1.2rem;
	}
`;

export const BreakupLabel = styled.div<{ hasIcon?: boolean }>`
	display: grid;
	grid-template-columns: auto 1rem;
	grid-gap: 0.8rem;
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
			height: 1.6rem;
			width: 1.6rem;
		}
	`
			: ``};
`;

export const TotalPayableWrapper = styled.div`
	display: grid;
	grid-template-columns: auto auto;
	justify-content: space-between;

	.payable-value,
	.payable-title {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
	}
`;

export const Separator = styled.div<{ dashed?: boolean; noMargin: boolean }>`
	border-top: 1px ${({ dashed }) => (dashed ? 'dashed' : 'solid')}
		${colors.GREY['E2']};
	margin: ${({ noMargin }) => (noMargin ? `2.4rem 0` : `2.4rem 2rem`)};
`;

export const BreakupValue = styled.div`
	color: ${colors.GREY['44']};
	${getFontDetailsByLabel(TYPE_LABELS.TABLE_MEDIUM)};

	&.tea-green {
		color: ${colors.GREEN_3};
	}
`;

export const SavedBooster = styled.div`
	display: grid;
	grid-column-gap: 0.4rem;
	padding: 0.4rem 0.6rem;
	margin-top: 0.5rem;
	border-radius: 0.2rem;
	background: ${colors.SOOTHING_GREEN};
	width: max-content;
	grid-template-columns: auto auto;
	align-items: center;

	svg {
		height: 1.3rem;
		width: 1.3rem;
	}

	span {
		color: ${colors.GREEN_3};
		${getFontDetailsByLabel(TYPE_LABELS.MISC_TAG_REGULAR)};
	}
`;
