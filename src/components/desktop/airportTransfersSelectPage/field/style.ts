/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

import fonts from 'Static/typography/fonts';
import TYPE_LABELS from 'Static/typography/labels';

import { TopText } from '../locationPicker/style';

export const FieldsWrapper = styled.div`
	display: flex;
	align-items: center;
	gap: 1.25rem;

	border: 1px solid ${COLORS.GRAY.G6};

	border-radius: 0.5rem;
	background: ${COLORS.BRAND_COLORS.WHITE};

	:focus-within {
		border: 1px solid ${COLORS.PURPS.LIGHT_TONE_1};
		box-shadow: 0px 0px 8px 0px rgba(128, 0, 255, 0.16);
	}
`;

export const FieldContainer = styled.div`
	display: grid;
	grid-template-columns: auto 1fr;
	column-gap: 0.5rem;
	align-items: center;

	font-family: ${fonts.HALYARD.TEXT};

	cursor: pointer;

	svg {
		grid-row: span 2;
	}
`;

export const Title = styled(TopText)<{ $shouldDim: boolean }>`
	position: static;
	${props =>
		props.$shouldDim
			? getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)
			: getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)};

	transition: font-weight 0.2s ease-in;
	margin-bottom: 0.3125rem;

	line-height: 1;
`;

export const Placeholder = styled.div`
	font-size: 0.9375rem;
	font-weight: 300;
	line-height: 1rem;

	color: ${COLORS.GRAY.G4};
`;

export const Value = styled.div`
	color: ${COLORS.GRAY.G2};
	font-size: 0.9375rem;
	font-style: normal;
	font-weight: 400;
	line-height: 1rem;
`;
