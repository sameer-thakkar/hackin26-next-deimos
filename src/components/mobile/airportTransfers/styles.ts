import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

import { LocationSearchWrapper } from 'Components/desktop/airportTransfersSelectPage/locationPicker/style';

import TYPE_LABELS from 'Static/typography/labels';

export const InputDisplay = styled.input<{
	placeholder?: string;
	$useNativePlaceholder: boolean;
}>`
	width: 100%;
	padding: ${({ placeholder, $useNativePlaceholder }) =>
		placeholder && !$useNativePlaceholder
			? '2.4rem 1.2rem 1rem 3.6rem'
			: '1.8rem 1.2rem 1.8rem 3.6rem'};
	border: 1px solid ${COLORS.GRAY.G6};
	border-radius: 0.8rem;
	text-overflow: ellipsis;

	height: 5.6rem;

	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};

	&:focus {
		outline: none;
		border: 1px solid ${COLORS.PURPS.LIGHT_TONE_1};
		box-shadow: 0px 0px 8px 0px rgba(128, 0, 255, 0.16);
	}

	&::placeholder {
		color: ${({ placeholder, $useNativePlaceholder }) =>
			placeholder && !$useNativePlaceholder
				? 'transparent' // custom placeholder
				: COLORS.GRAY.G5};
	}

	:not(:placeholder-shown) {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)};
		line-height: 2rem;
	}

	${({ placeholder }) =>
		!placeholder &&
		`
		svg {
			top: 1.8rem;
		}
	`}

	::selection {
		background: ${COLORS.PURPS.LIGHT_TONE_3};
	}
`;

export const FieldWrapper = styled(LocationSearchWrapper)<{
	$hasValue: boolean;
}>`
	width: 100%;

	input:focus ~ .label {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
	}

	.label {
		transition: 0.2s;
		position: absolute;
		display: block;
		top: calc(50% - 0.9rem);
		left: 3.8rem;
		pointer-events: none;

		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};

		${({ $hasValue }) =>
			$hasValue &&
			`
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};

			top: 0.8rem;
		 `};

		color: ${COLORS.GRAY.G4};

		z-index: 0;
	}
`;

export const IconWrapper = styled.span`
	position: absolute;
	top: calc(50% - 0.8rem);
	left: 1.3rem;

	svg {
		width: 1.6rem;
		height: 1.6rem;
	}
`;
