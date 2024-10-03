/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

import TYPE_LABELS from 'Static/typography/labels';

import { DropdownContainer } from '../locationPicker/style';

export const PaxSelectorContainer = styled.div<{
	$isFocused: boolean;
}>`
	/* height: 6.2rem; */
	height: 100%;

	display: flex;
	align-items: center;

	border: 1px solid ${COLORS.GRAY.G6};

	border-radius: 0.5rem;
	background: ${COLORS.BRAND_COLORS.WHITE};

	position: relative;

	${({ $isFocused }) =>
		$isFocused &&
		`
		border: 1px solid ${COLORS.PURPS.LIGHT_TONE_1};

		box-shadow: 0px 0px 8px 0px rgba(128, 0, 255, 0.16);`}

	.field {
		flex-grow: 1;
		padding: 0.875rem 0.75rem 0.875rem 0.875rem;
		height: 100%;
	}

	svg {
		width: 1.375rem;
		height: 1.375rem;
	}
`;

export const PaxItemContainer = styled.div`
	display: flex;
	align-items: center;
	justify-content: space-between;

	gap: 1.5rem;

	&:not(:last-child) {
		margin-bottom: 1.5rem;
	}

	.label {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)}
		color: ${COLORS.GRAY.G2}
	}

	.pax-description {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_XS)}
		color: ${COLORS.GRAY.G4};
		margin-top: 0.25rem;
	}

	@media (max-width: 768px) {
		.label {
			font-size: 0.9375rem;
		}
		.pax-description {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)}
		}
	}
`;

export const PaxSelectDropdownContainer = styled(DropdownContainer)`
	width: max-content;
	right: 0;

	padding: 1.5rem;

	user-select: none;
`;
