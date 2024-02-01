import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

import TYPE_LABELS from 'Static/typography/labels';

import { DropdownContainer } from '../locationPicker/style';

export const PaxSelectorContainer = styled.div<{
	$isFocused: boolean;
}>`
	height: 5.8rem;
	width: 20.5rem;

	display: flex;
	align-items: center;

	border: 1px solid ${COLORS.GRAY.G6};

	border-radius: 0.8rem;
	background: ${COLORS.BRAND_COLORS.WHITE};

	position: relative;

	${({ $isFocused }) =>
		$isFocused &&
		`
		border: 1px solid ${COLORS.PURPS.LIGHT_TONE_1};

		box-shadow: 0px 0px 8px 0px rgba(128, 0, 255, 0.16);`}

	.field {
		flex-grow: 1;
		padding: 1.1rem 1.2rem;
	}

	svg {
		width: 2.2rem;
		height: 2.2rem;
	}
`;

export const PaxItemContainer = styled.div`
	display: flex;
	align-items: center;
	justify-content: space-between;

	gap: 2.4rem;

	&:not(:last-child) {
		margin-bottom: 2.4rem;
	}

	.label {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)}
		color: ${COLORS.GRAY.G2}
	}

	.pax-description {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_XS)}
		color: ${COLORS.GRAY.G4};
		margin-top: 0.4rem;
	}

	@media (max-width: 768px) {
		.label {
			font-size: 1.5rem;
		}
		.pax-description {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)}
		}
	}
`;

export const PaxSelectDropdownContainer = styled(DropdownContainer)`
	width: max-content;
	right: 0;

	padding: 2.4rem;

	user-select: none;
`;
