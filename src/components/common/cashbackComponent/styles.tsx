/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const CashbackLineWrapper = styled.div<{ $margin?: string }>`
	width: 100%;
	display: flex;
	gap: 0.25rem;
	margin: ${({ $margin }) => $margin};
	& .core-tooltip-container {
		margin-bottom: 1.25rem !important;
	}
`;

export const CashbackLabel = styled.div`
	color: ${colors.JOY_MUSTARD_3};
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)};
	display: flex;
	gap: 0.3125rem;
`;

export const CashbackBlockWrapper = styled.div<{ $margin?: string }>`
	width: 100%;
	display: flex;
	justify-content: center;
	align-items: center;
	gap: 0.75rem;
	padding: 0.75rem;
	border-radius: 0.5rem;
	background-color: ${colors.FADED_PALE};
	margin: ${({ $margin }) => $margin};
	position: relative;
`;

export const CashbackBlockAnimationContainer = styled.div`
	width: 2.8125rem;
	height: 2.8125rem;
	flex-shrink: 0;
`;

export const CashbackBlockContentSection = styled.div`
	display: flex;
	flex-direction: column;
	justify-content: center;
	gap: 0.25rem;
	margin-right: -0.125rem;
`;

export const CashbackBlockSubContent = styled.div`
	display: flex;
	align-items: center;
	gap: 0.3125rem;
	& .core-tooltip-container {
		margin-bottom: 3.4375rem !important;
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
