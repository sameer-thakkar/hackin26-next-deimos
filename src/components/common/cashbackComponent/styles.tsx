import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const CashbackLineWrapper = styled.div<{ $margin?: string }>`
	width: 100%;
	display: flex;
	gap: 0.4rem;
	margin: ${({ $margin }) => $margin};
	& .core-tooltip-container {
		margin-bottom: 2rem !important;
	}
`;

export const CashbackLabel = styled.div`
	color: ${colors.JOY_MUSTARD_3};
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)};
	display: flex;
	gap: 0.5rem;
`;

export const CashbackBlockWrapper = styled.div<{ $margin?: string }>`
	width: 100%;
	display: flex;
	justify-content: center;
	align-items: center;
	gap: 1.2rem;
	padding: 1.2rem;
	border-radius: 0.8rem;
	background-color: ${colors.FADED_PALE};
	margin: ${({ $margin }) => $margin};
	position: relative;
`;

export const CashbackBlockAnimationContainer = styled.div`
	width: 4.5rem;
	height: 4.5rem;
	flex-shrink: 0;
`;

export const CashbackBlockContentSection = styled.div`
	display: flex;
	flex-direction: column;
	justify-content: center;
	gap: 0.4rem;
	margin-right: -0.2rem;
`;

export const CashbackBlockSubContent = styled.div`
	display: flex;
	align-items: center;
	gap: 0.5rem;
	& .core-tooltip-container {
		margin-bottom: 5.5rem !important;
	}
	& .tooltip-svg {
		display: none;
	}
`;

export const CashbackBlockHeading = styled.div`
	color: ${colors.GREY_DS.G2};
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)};
`;

export const CashbackBlockLabel = styled.div`
	color: ${colors.GREY[88]};
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
`;
