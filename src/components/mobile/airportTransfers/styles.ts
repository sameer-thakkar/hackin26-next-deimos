/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

import { LocationSearchWrapper } from 'Components/desktop/airportTransfersSelectPage/locationPicker/style';

import TYPE_LABELS from 'Static/typography/labels';

export const InputDisplay = styled.input<{
	placeholder?: string;
	$useNativePlaceholder: boolean;
	$showClearButton?: boolean;
}>`
	width: 100%;
	padding: ${({ placeholder, $useNativePlaceholder }) =>
		placeholder && !$useNativePlaceholder
			? '1.5rem 0.75rem 0.75rem 2.25rem'
			: '1.125rem 0.75rem 1.125rem 2.25rem'};
	border: 1px solid ${COLORS.GRAY.G6};
	border-radius: 0.5rem;
	text-overflow: ellipsis;

	height: 3.5rem;

	${({ $showClearButton }) =>
		$showClearButton && `padding-right: 2.5rem !important;`};

	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};

	&:focus {
		outline: none;
		border: 1px solid ${COLORS.BRAND_COLORS.PURPS};
		box-shadow: 0px 0px 8px 0px rgba(128, 0, 255, 0.16);
	}

	&::placeholder {
		color: ${({ placeholder, $useNativePlaceholder }) =>
			placeholder && !$useNativePlaceholder
				? 'transparent' // custom placeholder
				: COLORS.GRAY.G3};
	}

	:not(:placeholder-shown) {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)};
		color: ${COLORS.GRAY.G2};
	}

	${({ placeholder }) =>
		!placeholder &&
		`
        svg {
            top: 1.125rem;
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
	position: relative;
	&:focus-within svg:not(.clear) path {
		stroke: ${COLORS.BRAND_COLORS.PURPS};
	}

	.label {
		transition: 0.2s;
		position: absolute;
		display: block;
		top: calc(50% - 0.5625rem);
		left: 2.34rem;
		pointer-events: none;

		color: ${COLORS.GRAY.G3};

		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};

		${({ $hasValue }) =>
			$hasValue &&
			`
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_XS)};
		color: ${COLORS.GRAY.G3};

			top: 0.75rem;
		 `};

		z-index: 0;
	}
	.clear-button {
		position: absolute;
		right: 1rem;
		top: calc(50% - 0.5rem);
		background-color: ${COLORS.BRAND_COLORS.WHITE};
	}
`;

export const IconWrapper = styled.span`
	position: absolute;
	top: calc(50% - 0.5rem);
	left: 0.8125rem;

	svg {
		width: 1rem;
		height: 1rem;
	}
`;
