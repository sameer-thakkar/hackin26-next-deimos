/* eslint-disable-next-line no-restricted-imports */
import styled, { css } from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

import fonts from 'Static/typography/fonts';
import TYPE_LABELS from 'Static/typography/labels';

import { TopText } from '../locationPicker/style';

export const FieldContainer = styled.div<{
	$isFocused?: boolean;
}>`
	display: grid;
	grid-template-columns: auto 1fr;
	column-gap: 0.5rem;
	align-items: center;
	height: 100%;

	cursor: pointer;

	svg {
		grid-row: span 2;
		width: 1.375rem;
		height: 1.375rem;
	}

	${({ $isFocused }) =>
		$isFocused &&
		css`
			svg path {
				stroke: ${COLORS.PURPS.LIGHT_TONE_1};
			}
		`};
`;

export const Title = styled(TopText)<{ $shouldDim: boolean }>`
	position: static;

	transition: font-weight 0.2s ease-in;

	line-height: 1;
	margin-top: -0.125rem;
	margin-bottom: 0.125rem;
`;

export const Placeholder = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
	font-size: 0.9375rem;

	color: ${COLORS.GRAY.G3};
	margin-bottom: -0.125rem;
`;

export const Value = styled.div`
	color: ${COLORS.GRAY.G2};

	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)};
	font-size: 0.9375rem;
	margin-bottom: -0.125rem;
`;
